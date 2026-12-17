import { saturate } from "./physics"
import type { GlassViewHandle, GlassViewSpec } from "./runtime"
import {
  checkboxGeometry,
  checkboxOptics,
  checkboxWidths,
  switchGeometry,
  switchOptics,
  switchWidths,
} from "./toggle-optics"

/**
 * Render the original switch/checkbox optics over a Destyler toggle.
 * The native component still owns checked state, forms, keyboard and focus.
 */
export function mountOriginalGlassToggle(
  control: HTMLElement,
  input: HTMLInputElement,
  options: {
    kind: "switch" | "checkbox"
    size?: "sm" | "md" | "lg"
    shape?: "circle" | "rounded"
  },
): { destroy(): void; refresh(): void } {
  const doc = control.ownerDocument
  const win = doc.defaultView
  if (!win || win !== globalThis.window || input.ownerDocument !== doc)
    throw new Error(
      "Liquid Glass toggle: control and input must be in this document",
    )
  if (control.querySelector(":scope > .rd-original-glass-toggle"))
    throw new Error("Liquid Glass toggle: control already mounted")
  const kind = options.kind
  const size = options.size ?? "md"
  const circle = options.shape === "circle"
  const forced = win.matchMedia("(forced-colors: active)")
  const abort = new AbortController()
  const listen = { signal: abort.signal }
  const canvas = doc.createElement("canvas")
  canvas.className = "rd-original-glass-toggle"
  canvas.setAttribute("aria-hidden", "true")
  control.append(canvas)
  let pressed = false
  let drag:
    | {
        id: number
        startX: number
        initial: number
        trail: { x: number; t: number }[]
        position: number | null
      }
    | undefined
  let suppressClick = false
  let handle: GlassViewHandle | undefined
  let epoch = 0
  const refresh = () => handle?.invalidate()

  const pixels = kind === "switch" ? switchWidths[size] : checkboxWidths[size]
  const geometry = kind === "switch" ? switchGeometry : checkboxGeometry
  function makeSpec(): GlassViewSpec {
    const spec: GlassViewSpec =
      kind === "switch"
        ? switchOptics(
            pixels,
            () => input.checked,
            () => pressed,
            () => drag?.position ?? null,
          )
        : checkboxOptics(
            pixels,
            () => input.checked,
            () => pressed,
            circle,
          )
    canvas.style.left = `${-geometry.x * spec.unit}px`
    canvas.style.top = `${-geometry.top * spec.unit}px`
    canvas.style.width = `${spec.width}px`
    canvas.style.height = `${spec.height}px`
    control.style.setProperty(
      "--rd-original-glass-width",
      `${kind === "switch" ? switchGeometry.track * spec.unit : pixels}px`,
    )
    control.style.setProperty("--rd-original-glass-height", `${pixels}px`)
    control.style.setProperty(
      "--rd-original-glass-radius",
      `${kind === "switch" || circle ? pixels / 2 : pixels * 0.3}px`,
    )
    return spec
  }

  const sync = () => {
    const ticket = ++epoch
    handle?.dispose()
    handle = undefined
    control.removeAttribute("data-liquid-glass-original")
    if (abort.signal.aborted || forced.matches) return
    const spec = makeSpec()
    const source = spec.draw
    spec.draw = (...args) => {
      if (ticket === epoch && !abort.signal.aborted)
        control.setAttribute("data-liquid-glass-original", kind)
      return source(...args)
    }
    import("./runtime")
      .then(({ getGlassRuntime }) => getGlassRuntime())
      .then((runtime) => runtime.createView(canvas, () => spec))
      .then((view) => {
        if (ticket !== epoch || abort.signal.aborted) view.dispose()
        else {
          handle = view
          refresh()
        }
      })
      .catch(() => {
        if (ticket === epoch)
          control.removeAttribute("data-liquid-glass-original")
      })
  }

  function checkedEvent() {
    refresh()
    queueMicrotask(refresh)
  }
  input.addEventListener("change", checkedEvent, listen)
  input.addEventListener("input", checkedEvent, listen)
  input.addEventListener("keydown", checkedEvent, listen)
  input.form?.addEventListener(
    "reset",
    () => {
      win!.setTimeout(refresh, 0)
    },
    listen,
  )
  const state = new MutationObserver(refresh)
  state.observe(control, {
    attributes: true,
    attributeFilter: ["data-state", "data-disabled", "aria-checked"],
  })
  state.observe(input, {
    attributes: true,
    attributeFilter: ["checked", "disabled", "aria-checked"],
  })
  forced.addEventListener("change", sync, listen)

  control.addEventListener(
    "pointerdown",
    (event) => {
      if (event.button !== 0 || input.disabled || drag || !handle) return
      pressed = true
      drag = {
        id: event.pointerId,
        startX: event.clientX,
        initial: Number(input.checked),
        trail: [{ x: event.clientX, t: event.timeStamp }],
        position: null,
      }
      if (kind === "switch") control.setPointerCapture(event.pointerId)
      refresh()
    },
    listen,
  )
  control.addEventListener(
    "pointermove",
    (event) => {
      if (kind !== "switch" || drag?.id !== event.pointerId) return
      drag.trail.push({ x: event.clientX, t: event.timeStamp })
      while (drag.trail.length > 2 && event.timeStamp - drag.trail[0].t > 80)
        drag.trail.shift()
      const dx = event.clientX - drag.startX
      if (drag.position === null && Math.abs(dx) < 3) return
      const travel =
        switchGeometry.track - switchGeometry.knob - 2 * switchGeometry.pad
      drag.position = saturate(
        drag.initial + dx / ((travel * pixels) / switchGeometry.height),
      )
      refresh()
    },
    listen,
  )
  const release = (event: PointerEvent) => {
    const current = drag
    if (!current || current.id !== event.pointerId) return
    pressed = false
    drag = undefined
    if (
      kind === "switch" &&
      current.position !== null &&
      event.type === "pointerup" &&
      !input.disabled
    ) {
      const first = current.trail[0]
      const duration = event.timeStamp - first.t
      const velocity =
        duration > 0 && duration <= 160
          ? (event.clientX - first.x) / duration
          : 0
      const next =
        Math.abs(velocity) >= 0.11 ? velocity > 0 : current.position > 0.5
      suppressClick = true
      win!.setTimeout(() => {
        suppressClick = false
      }, 0)
      if (next !== input.checked) input.click()
    }
    refresh()
  }
  win.addEventListener("pointerup", release, listen)
  win.addEventListener("pointercancel", release, listen)
  control.addEventListener("lostpointercapture", release, listen)
  if (kind === "checkbox")
    control.addEventListener("pointerleave", release, listen)
  control.addEventListener(
    "click",
    (event) => {
      if (suppressClick && event.isTrusted && event.detail !== 0) {
        event.preventDefault()
        event.stopImmediatePropagation()
      }
    },
    { ...listen, capture: true },
  )
  sync()
  return {
    refresh,
    destroy() {
      abort.abort()
      epoch++
      state.disconnect()
      handle?.dispose()
      handle = undefined
      canvas.remove()
      control.removeAttribute("data-liquid-glass-original")
      for (const name of ["width", "height", "radius"])
        control.style.removeProperty("--rd-original-glass-" + name)
    },
  }
}
