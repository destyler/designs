// Clear pill button adapted from upstream GlassButton and GlassLayer at eb79ea7.
// Keep its shader, spring targets and lighting; limit scene capture to a caller's demo region.
import { drawAround, drawDom } from "./dom-snapshot"
import {
  DESIGN_HEIGHT,
  PULL,
  SPRINGS,
  clamp,
  cohesionSoftness,
  getGlassEngine,
  lerp,
  rgbCss,
  stepSpring,
  surfaceColorOf,
} from "./engine"
import type { GlassView, Rgb } from "./engine"

export function mountOriginalGlassButton(
  host: HTMLButtonElement,
  scene: HTMLElement,
  options: { tint?: number } = {},
): { destroy(): void; refresh(): void } {
  if (
    !scene.contains(host) ||
    scene === host ||
    scene === host.ownerDocument.body
  )
    throw new Error("Liquid Glass: button needs a dedicated backdrop region")
  const win = host.ownerDocument.defaultView
  if (!win || win !== globalThis.window)
    throw new Error("Liquid Glass: button must be in this document")
  if (host.hasAttribute("data-glass-host"))
    throw new Error("Liquid Glass: button already mounted")
  const canvas = host.ownerDocument.createElement("canvas")
  canvas.setAttribute("aria-hidden", "true")
  canvas.className = "rd-original-glass-button-canvas"
  host.dataset.glassHost = ""
  host.prepend(canvas)
  const forced = win.matchMedia("(forced-colors: active)")
  const abort = new AbortController()
  let detach = () => {}
  let refresh = () => {}
  let epoch = 0
  const sync = async () => {
    const ticket = ++epoch
    detach()
    if (forced.matches || abort.signal.aborted) return
    try {
      const stop = await connect()
      if (ticket === epoch && !abort.signal.aborted) detach = stop
      else stop()
    } catch {
      delete host.dataset.glassReady
    }
  }
  async function connect() {
    const engine = getGlassEngine()
    const ctx = canvas.getContext("2d")
    if (!engine || !ctx) return () => {}
    const events = new AbortController()
    const listen = { signal: events.signal }
    const press = { x: 0, v: 0 }
    const growX = { x: 0, v: 0 }
    const growY = { x: 0, v: 0 }
    const scale = { x: 1, v: 0 }
    let pressed = false
    let hovered = false
    let w = 0
    let h = 0
    let surface: Rgb = [1, 1, 1]
    let color: Rgb = [1, 1, 1]
    const maxScale = () => 1 + 12 / Math.max(w, 1)
    const dirty = () => {
      view.dirty = true
      engine!.wake()
    }
    const view: GlassView = {
      canvas,
      ctx,
      visible: true,
      dirty: true,
      button: true,
      pull: true,
      grow: 1,
      drawn: () => {
        host.dataset.glassReady = ""
      },
      lost: () => {
        delete host.dataset.glassReady
        view.grow = 1
      },
      step(dt, still) {
        if (still) {
          for (const spring of [press, growX, growY])
            Object.assign(spring, { x: 0, v: 0 })
          Object.assign(scale, { x: 1, v: 0 })
          view.grow = 1
          return false
        }
        const down = pressed || view.held === true
        const hov = Number(hovered)
        const target = down
          ? Math.min(1.08, maxScale())
          : hov
            ? Math.min(1.04, maxScale())
            : 1
        const a = stepSpring(press, Number(down), SPRINGS.press, dt)
        const b = stepSpring(growX, hov, SPRINGS.hoverX, dt)
        const c = stepSpring(growY, hov, SPRINGS.hoverY, dt)
        const d = stepSpring(scale, target, SPRINGS.press, dt)
        view.grow = scale.x
        return a || b || c || d
      },
      lens(read) {
        if (read || !w || !h) {
          w = host.offsetWidth
          h = host.offsetHeight
          const colorOf = engine!.resolveColor(
            surfaceColorOf(host.parentElement),
          )
          surface = [colorOf[0], colorOf[1], colorOf[2]]
          const light =
            0.2126 * surface[0] + 0.7152 * surface[1] + 0.0722 * surface[2] >
            0.5
          color = light ? [1, 1, 1] : [0, 0, 0]
          host.dataset.glassTone = light ? "light" : "dark"
        }
        if (w < 2 || h < 2) return null
        const p = clamp(press.x, -0.12, 1.15),
          pc = clamp(press.x)
        const s = Math.max(0.5, scale.x)
        const k = lerp(1, Math.min(1.08, maxScale()), p) / s
        const grow = (h * 0.08) / s
        const hx = (w / 2) * k + grow * growX.x
        const hy = (h / 2) * k + grow * growY.x
        const px = view.pulled?.sx ?? 1,
          py = view.pulled?.sy ?? 1
        const most =
          px === 1 && py === 1
            ? 0
            : Math.max(w, h) <= PULL.smallUntil
              ? PULL.smallStretchMax
              : PULL.stretchMax
        const melt = Math.ceil(cohesionSoftness(h) / 4) + 3
        const beside = (stretch: number) =>
          Math.max(8, Math.ceil(hx * (1 + stretch) - w / 2 + 2), melt)
        const above = (stretch: number) =>
          Math.max(10, Math.ceil(hy * (1 + stretch) - h / 2 + 2), melt)
        const x = beside(most),
          y = above(most)
        const padBottom = Math.round(
          h * Math.max(0.8, (22 * 1.6 + 34 * 1.5) / DESIGN_HEIGHT + 0.08) + 4,
        )
        const width = w + 2 * x,
          height = h + y + padBottom
        canvas.style.transformOrigin = `${x + w / 2}px ${y + h / 2}px`
        canvas.style.scale =
          px === 1 && py === 1
            ? ""
            : `${(1 / px).toFixed(6)} ${(1 / py).toFixed(6)}`
        const rect = host.getBoundingClientRect()
        const origin = {
          left: rect.left + (rect.width - w) / 2 - x,
          top: rect.top + (rect.height - h) / 2 - y,
        }
        const region = {
          ...origin,
          right: origin.left + width,
          bottom: origin.top + height,
        }
        const withoutHost = (el: Element) =>
          el === host ||
          el.hasAttribute("data-glass-skip") ||
          !!view.near?.includes(el)
        return {
          left: -x - host.clientLeft,
          top: -y - host.clientTop,
          width,
          height,
          room: most ? { x: x - beside(0), top: y - above(0) } : undefined,
          unit: h / DESIGN_HEIGHT,
          cx: x + w / 2,
          cy: y + h / 2,
          hx: hx * px,
          hy: hy * py,
          radius: 999,
          bodyX: 0,
          bevel: lerp(DESIGN_HEIGHT * 0.42, 62, pc),
          shadow: 0.12 * lerp(0.55, 1, pc),
          shadowSoftness: 34 * lerp(0.6, 1, pc),
          shadowOffset: 22 * lerp(0.5, 1, pc),
          strength: 1,
          color,
          surface,
          edgeClear: 0.2,
          cursorLight: true,
          pointerLight: true,
          reflection: {
            height: h,
            live: false,
            paint: (around, reach) =>
              drawAround(around, scene, { ...origin, width, height }, reach, {
                skip: withoutHost,
                onStale: dirty,
              }),
          },
          refraction: {
            paint(back) {
              back.fillStyle = rgbCss(surface)
              back.fillRect(0, 0, width, height)
              drawDom(back, scene, {
                origin,
                region,
                skip: withoutHost,
                onStale: dirty,
              })
              return true
            },
            refract: lerp(44, 37, pc),
            magnify: 0,
            dispersion: 0.12,
            blurCenter: 0.35,
            blurEdge: 2.2,
            frost: clamp(options.tint ?? 0.6),
            blur: 0,
          },
          screenX: rect.left + rect.width / 2,
          screenY: rect.top + rect.height / 2,
          scale: rect.width / Math.max(w * px, 1e-3),
        }
      },
    }
    const enabled = () =>
      !host.disabled && host.getAttribute("aria-disabled") !== "true"
    host.addEventListener(
      "pointerenter",
      (e) => {
        if (e.pointerType === "mouse" && enabled()) {
          hovered = true
          dirty()
        }
      },
      listen,
    )
    host.addEventListener(
      "pointerleave",
      () => {
        pressed = hovered = false
        dirty()
      },
      listen,
    )
    host.addEventListener(
      "pointerdown",
      (e) => {
        if (e.button === 0 && enabled()) {
          pressed = true
          engine.wake()
        }
      },
      listen,
    )
    const release = () => {
      pressed = false
      engine.wake()
    }
    win!.addEventListener("pointerup", release, listen)
    win!.addEventListener("pointercancel", release, listen)
    const io = new IntersectionObserver(([entry]) => {
      view.visible = entry.isIntersecting
      dirty()
    })
    io.observe(host)
    const ro = new ResizeObserver(dirty)
    ro.observe(host)
    const changes = new MutationObserver(dirty)
    changes.observe(host, {
      attributes: true,
      attributeFilter: ["disabled", "aria-disabled", "class"],
    })
    win!.addEventListener(
      "scroll",
      () => {
        view.repaint = true
        engine.wake()
      },
      { ...listen, capture: true, passive: true },
    )
    engine.add(view)
    refresh = dirty
    return () => {
      refresh = () => {}
      events.abort()
      engine.remove(view)
      io.disconnect()
      ro.disconnect()
      changes.disconnect()
      delete host.dataset.glassReady
      delete host.dataset.glassTone
      canvas.style.scale = ""
    }
  }
  forced.addEventListener("change", () => void sync(), { signal: abort.signal })
  void sync()
  return {
    refresh: () => refresh(),
    destroy() {
      epoch++
      abort.abort()
      detach()
      canvas.remove()
      delete host.dataset.glassHost
    },
  }
}
