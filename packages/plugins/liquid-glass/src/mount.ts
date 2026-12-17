import { createRenderer } from "./renderer"
import { stepSpring, type Spring } from "./spring"

export interface LiquidGlassOptions {
  /** Explicitly supplied, origin-clean canvas showing the background behind this group. */
  backdrop: HTMLCanvasElement
  /** Select decorative slots in root only. Defaults to [data-liquid-glass-target]. */
  targets?: string
}
export interface LiquidGlassMount {
  /** Notify the lens when the app has painted new pixels in the supplied backdrop. */
  refresh(): void
  destroy(): void
}
interface Target {
  context: CanvasRenderingContext2D | null
  spring: Spring
  over: boolean
  down: boolean
  positioned: boolean
  abort: AbortController
}
const mounted = new WeakSet<HTMLElement>()

/** Mount only after the root and backdrop exist. No document capture or framework dependency. */
export function mountLiquidGlass(
  root: HTMLElement,
  options: LiquidGlassOptions,
): LiquidGlassMount {
  const { backdrop } = options
  if (root === backdrop || !root.contains(backdrop)) {
    throw new Error("Liquid Glass: backdrop must be a canvas inside the root")
  }
  const doc = root.ownerDocument
  const win = doc.defaultView
  if (!win) return { refresh() {}, destroy() {} }
  if (mounted.has(root))
    throw new Error("Liquid Glass: this root is already mounted")
  const selector = options.targets ?? "[data-liquid-glass-target]"
  root.querySelector(selector)
  const forced = win.matchMedia("(forced-colors: active)")
  const reduced = win.matchMedia("(prefers-reduced-motion: reduce)")
  const lifecycle = new AbortController()
  const entries = new Map<HTMLElement, Target>()
  let renderer: ReturnType<typeof createRenderer> = null
  let dirty = true
  let uploaded = false
  let frame = 0
  let last = 0
  let stopped = false

  function request() {
    if (!stopped && !frame) frame = win!.requestAnimationFrame(draw)
  }

  function refresh() {
    dirty = true
    request()
  }

  const size = new ResizeObserver(request)

  function detach(element: HTMLElement, target: Target) {
    target.abort.abort()
    target.context?.canvas.remove()
    if (target.positioned)
      element.removeAttribute("data-liquid-glass-positioned")
    element.removeAttribute("data-liquid-glass")
    size.unobserve(element)
    entries.delete(element)
  }

  function scan() {
    const targets = [...root.querySelectorAll<HTMLElement>(selector)]
      .filter(
        (el) =>
          el !== backdrop &&
          !el.contains(backdrop) &&
          el instanceof win!.HTMLElement,
      )
      .slice(0, 24)
    for (const [el, entry] of entries)
      if (!targets.includes(el)) detach(el, entry)
    for (const el of targets) {
      if (entries.has(el) || el.hasAttribute("data-liquid-glass")) continue
      const canvas = doc.createElement("canvas")
      canvas.className = "rd-liquid-glass-lens"
      canvas.setAttribute("aria-hidden", "true")
      const context = canvas.getContext("2d")
      const abort = new AbortController()
      const entry = {
        context,
        abort,
        over: false,
        down: false,
        spring: { x: 0, v: 0 },
        positioned: win!.getComputedStyle(el).position === "static",
      }
      if (entry.positioned) el.setAttribute("data-liquid-glass-positioned", "")
      el.setAttribute("data-liquid-glass", "fallback")
      entries.set(el, entry)
      if (context) el.append(canvas)
      size.observe(el)
      const event = { passive: true, signal: abort.signal }
      el.addEventListener(
        "pointerenter",
        (e) => {
          entry.over = e.pointerType !== "touch"
          request()
        },
        event,
      )
      el.addEventListener(
        "pointerleave",
        () => {
          entry.over = false
          request()
        },
        event,
      )
      el.addEventListener(
        "pointerdown",
        () => {
          entry.down = true
          request()
        },
        event,
      )
    }
    request()
  }

  function draw(time: number) {
    frame = 0
    if (stopped || doc.hidden) return
    const dt = last ? Math.min(0.04, (time - last) / 1000) : 1 / 60
    const background = backdrop.getBoundingClientRect()
    const useGpu =
      renderer &&
      !forced.matches &&
      background.width > 0 &&
      background.height > 0
    if (useGpu && dirty) {
      uploaded = renderer!.upload(backdrop)
      dirty = false
    }
    let moving = false
    const ratio = Math.min(2, win!.devicePixelRatio || 1)
    for (const [el, entry] of entries) {
      if (!el.isConnected) continue
      const disabled =
        el.closest("[data-disabled],[aria-disabled=true],:disabled") !== null
      const energy = disabled ? 0 : entry.down ? 1 : entry.over ? 0.42 : 0
      if (reduced.matches || forced.matches || !useGpu) {
        entry.spring.x = 0
        entry.spring.v = 0
      } else {
        moving =
          stepSpring(entry.spring, energy, { omega: 22, zeta: 0.68 }, dt) ||
          moving
      }
      const rect = el.getBoundingClientRect()
      const fits =
        rect.width > 0 &&
        rect.height > 0 &&
        rect.left >= background.left - 0.5 &&
        rect.right <= background.right + 0.5 &&
        rect.top >= background.top - 0.5 &&
        rect.bottom <= background.bottom + 0.5
      if (!useGpu || !uploaded || !fits || !entry.context) {
        el.setAttribute("data-liquid-glass", "fallback")
        continue
      }
      const radius = win!.getComputedStyle(el).borderTopLeftRadius
      const width = Math.min(rect.width, rect.height)
      const r = radius.endsWith("%")
        ? (parseFloat(radius) * width) / 100
        : parseFloat(radius)
      renderer!.draw(
        entry.context,
        rect,
        background,
        Math.max(0, Math.min(width / 2, r || 0)),
        Math.max(0, entry.spring.x),
        ratio,
      )
      const swell =
        1 + Math.max(0, entry.spring.x) * (el.matches("button") ? 0.11 : 0.06)
      entry.context.canvas.style.transform = `scale(${swell})`
      el.setAttribute("data-liquid-glass", "webgl")
    }
    last = moving ? time : 0
    if (moving) request()
  }

  function release() {
    for (const entry of entries.values()) entry.down = false
    request()
  }
  function onLost() {
    renderer = null
    for (const el of entries.keys())
      el.setAttribute("data-liquid-glass", "fallback")
    request()
  }

  size.observe(root)
  size.observe(backdrop)
  const watch = new MutationObserver(scan)
  watch.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: [
      "data-liquid-glass-target",
      "data-state",
      "data-disabled",
      "aria-disabled",
      "aria-valuenow",
    ],
  })
  const event = { passive: true, signal: lifecycle.signal }
  for (const type of ["pointerup", "pointercancel", "blur"])
    win.addEventListener(type, release, event)
  root.addEventListener("pointermove", request, event)
  win.addEventListener("resize", request, event)
  win.addEventListener("scroll", request, { ...event, capture: true })
  doc.addEventListener("visibilitychange", request, event)
  forced.addEventListener("change", request, event)
  reduced.addEventListener("change", request, event)
  // Start before the first paint; fallback remains in place when creation fails.
  try {
    renderer = createRenderer(doc)
  } catch {
    /* unavailable graphics driver */
  }
  renderer?.surface.addEventListener("webglcontextlost", onLost, event)
  mounted.add(root)
  scan()

  return {
    refresh,
    destroy() {
      if (stopped) return
      stopped = true
      lifecycle.abort()
      win.cancelAnimationFrame(frame)
      size.disconnect()
      watch.disconnect()
      for (const [el, entry] of entries) detach(el, entry)
      renderer?.dispose()
      mounted.delete(root)
    },
  }
}
