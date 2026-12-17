import { saturate } from "./physics"
import { rangeOptics, sliderMargin, sliderTrackHeight } from "./slider-optics"
import type { GlassViewHandle } from "./runtime"

export interface OriginalGlassSliderPointer {
  /** Use the same step as the native Slider. */
  step: number
  /** The owning component may accept or veto the requested value. */
  onValueRequest(value: number): void
}

function roundToStep(raw: number, min: number, max: number, step: number) {
  const decimals = (value: number) => {
    const [base, power = "0"] = String(value).toLowerCase().split("e")
    return Math.max(0, (base.split(".")[1]?.length ?? 0) - Number(power))
  }
  const precision = Math.min(15, Math.max(decimals(min), decimals(step)))
  return Math.max(
    min,
    Math.min(
      max,
      Number((min + Math.round((raw - min) / step) * step).toFixed(precision)),
    ),
  )
}

/** Original lens and track optics for one horizontal Destyler slider. */
export function mountOriginalGlassSlider(
  track: HTMLElement,
  thumb: HTMLElement,
  size: keyof typeof sliderTrackHeight = "md",
  pointer?: OriginalGlassSliderPointer,
): { destroy(): void; refresh(): void } {
  if (pointer && (!Number.isFinite(pointer.step) || pointer.step <= 0))
    throw new Error("Liquid Glass slider: step must be positive and finite")
  const doc = track.ownerDocument
  const win = doc.defaultView
  if (!win || win !== globalThis.window || thumb.ownerDocument !== doc)
    throw new Error(
      "Liquid Glass slider: track and thumb must be in this document",
    )
  if (track.querySelector(":scope > .rd-original-glass-slider"))
    throw new Error("Liquid Glass slider: track already mounted")
  const canvas = doc.createElement("canvas")
  canvas.className = "rd-original-glass-slider"
  canvas.setAttribute("aria-hidden", "true")
  track.append(canvas)
  const forced = win.matchMedia("(forced-colors: active)")
  const abort = new AbortController()
  const listen = { signal: abort.signal }
  const height = sliderTrackHeight[size]
  let press: number | null = null
  let gesture:
    | {
        startX: number
        fraction: number
        before: number
        width: number
        moved: boolean
        last: number
      }
    | undefined
  let activeSpec: ReturnType<typeof rangeOptics> | undefined
  const clearGesture = () => {
    const id = press
    press = null
    gesture = undefined
    if (id !== null && track.hasPointerCapture(id))
      track.releasePointerCapture(id)
  }
  let handle: GlassViewHandle | undefined
  let epoch = 0
  const refresh = () => handle?.invalidate()
  const measure = () => track.getBoundingClientRect().width
  const values = () => ({
    min: Number(thumb.getAttribute("aria-valuemin") ?? 0),
    max: Number(thumb.getAttribute("aria-valuemax") ?? 100),
    now: Number(thumb.getAttribute("aria-valuenow") ?? 0),
  })
  const disabled = () =>
    track.hasAttribute("data-disabled") ||
    thumb.hasAttribute("data-disabled") ||
    thumb.getAttribute("aria-disabled") === "true" ||
    thumb.getAttribute("aria-readonly") === "true" ||
    track.hasAttribute("data-readonly")
  const fraction = () => {
    const { min, max, now } = values()
    return max > min ? saturate((now - min) / (max - min)) : 0
  }
  function requestFraction(f: number, session: NonNullable<typeof gesture>) {
    if (!pointer || disabled()) return
    const { min, max } = values()
    const next = roundToStep(
      min + saturate(f) * (max - min),
      min,
      max,
      pointer.step,
    )
    if (next === session.last) return
    session.last = next
    pointer.onValueRequest(next)
  }
  const update = () => {
    const unit = height / 32
    const areaHeight = 68 * unit + 8
    canvas.style.left = `${-sliderMargin.x * unit}px`
    canvas.style.top = `${areaHeight / 2 - sliderMargin.top * unit}px`
    canvas.style.width = `${measure() + sliderMargin.x * 2 * unit}px`
    canvas.style.height = `${(sliderMargin.top + sliderMargin.bottom) * unit}px`
    track.style.setProperty("--rd-original-glass-height", `${areaHeight}px`)
    refresh()
  }
  const sync = () => {
    const ticket = ++epoch
    handle?.dispose()
    handle = undefined
    activeSpec = undefined
    clearGesture()
    track.removeAttribute("data-liquid-glass-original-slider")
    if (abort.signal.aborted || forced.matches) return
    const spec = rangeOptics(measure, height, fraction, () => press !== null)
    activeSpec = spec
    const draw = spec.draw
    spec.draw = (...args) => {
      if (
        ticket === epoch &&
        !abort.signal.aborted &&
        !track.hasAttribute("data-liquid-glass-original-slider")
      ) {
        track.setAttribute("data-liquid-glass-original-slider", "")
        update()
      }
      return draw(...args)
    }
    import("./runtime")
      .then(({ getGlassRuntime }) => getGlassRuntime())
      .then((runtime) => runtime.createView(canvas, () => spec))
      .then((view) => {
        if (abort.signal.aborted || ticket !== epoch) view.dispose()
        else {
          handle = view
          update()
        }
      })
      .catch(() => {
        if (ticket === epoch)
          track.removeAttribute("data-liquid-glass-original-slider")
      })
  }
  const sizeObserver = new ResizeObserver(update)
  sizeObserver.observe(track)
  const state = new MutationObserver(refresh)
  state.observe(thumb, {
    attributes: true,
    attributeFilter: ["aria-valuenow", "aria-valuemin", "aria-valuemax"],
  })
  track.addEventListener(
    "pointerdown",
    (event) => {
      if (event.button !== 0 || disabled()) return
      const rect = track.getBoundingClientRect()
      const canHandle =
        pointer &&
        activeSpec &&
        rect.width > 0 &&
        track.hasAttribute("data-liquid-glass-original-slider") &&
        track.getAttribute("data-orientation") !== "vertical" &&
        win!.getComputedStyle(track).direction !== "rtl" &&
        !event.altKey &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.shiftKey
      if (!canHandle) {
        if (press === null) {
          press = event.pointerId
          refresh()
        }
        return
      }
      event.preventDefault()
      event.stopImmediatePropagation()
      if (press !== null) return
      try {
        track.setPointerCapture(event.pointerId)
      } catch {
        return
      }
      const x = event.clientX - rect.left
      const { now } = values()
      const fromLens = activeSpec!.hitsLens(x)
      gesture = {
        startX: event.clientX,
        fraction: fromLens ? fraction() : x / rect.width,
        before: now,
        width: rect.width,
        moved: false,
        last: now,
      }
      press = event.pointerId
      thumb.focus({ preventScroll: true })
      if (!fromLens) requestFraction(gesture.fraction, gesture)
      refresh()
    },
    { ...listen, capture: true },
  )
  track.addEventListener(
    "pointermove",
    (event) => {
      if (press !== event.pointerId || !gesture) return
      event.stopImmediatePropagation()
      const dx = event.clientX - gesture.startX
      if (Math.abs(dx) > 3) gesture.moved = true
      requestFraction(gesture.fraction + dx / gesture.width, gesture)
    },
    { ...listen, capture: true },
  )
  const release = (event: PointerEvent) => {
    if (press !== event.pointerId) return
    const active = gesture
    clearGesture()
    if (
      active &&
      event.type === "pointercancel" &&
      !active.moved &&
      !disabled() &&
      active.last !== active.before
    )
      pointer?.onValueRequest(active.before)
    refresh()
  }
  win.addEventListener("pointerup", release, listen)
  win.addEventListener("pointercancel", release, listen)
  track.addEventListener("lostpointercapture", release, listen)
  forced.addEventListener("change", sync, listen)
  sync()
  return {
    refresh,
    destroy() {
      clearGesture()
      abort.abort()
      epoch++
      state.disconnect()
      sizeObserver.disconnect()
      handle?.dispose()
      handle = undefined
      canvas.remove()
      track.removeAttribute("data-liquid-glass-original-slider")
      track.style.removeProperty("--rd-original-glass-height")
    },
  }
}
