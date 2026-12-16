export function canRotate(autoplay?: boolean, interval?: number) {
  return (
    autoplay === true &&
    !(interval !== undefined && Number.isFinite(interval) && interval <= 0)
  )
}

type RotationOptions = {
  enabled: boolean
  count: number
  interval?: number
  pauseOnHover?: boolean
}

/** Timer ownership is local to one mounted carousel and never runs during SSR. */
export function createCarouselRotation(
  advance: (root: HTMLElement) => void,
  setArmed: (armed: boolean) => void,
) {
  let root: HTMLElement | undefined
  let view: Window | null = null
  let motion: MediaQueryList | undefined
  let timer: number | undefined
  let armed = false
  let hovered = false
  let config: RotationOptions = { enabled: false, count: 0 }

  const clear = () => {
    if (timer !== undefined) view?.clearTimeout(timer)
    timer = undefined
  }
  const schedule = () => {
    clear()
    if (
      !armed ||
      !config.enabled ||
      config.count < 2 ||
      !root ||
      !view ||
      root.ownerDocument.hidden ||
      (hovered && config.pauseOnHover !== false)
    )
      return
    const delay = config.interval
    timer = view.setTimeout(
      () => {
        timer = undefined
        if (!root) return
        advance(root)
        schedule()
      },
      typeof delay === "number" && Number.isFinite(delay) && delay > 0
        ? Math.max(1, Math.min(delay, 2_147_483_647))
        : 3000,
    )
  }
  const arm = (next: boolean) => {
    armed = next
    setArmed(next)
    schedule()
  }
  const enter = () => {
    hovered = true
    if (config.pauseOnHover !== false) clear()
  }
  const leave = () => {
    hovered = false
    if (config.pauseOnHover !== false) schedule()
  }
  const focus = (event: FocusEvent) => {
    const target = event.target
    if (
      config.enabled &&
      target instanceof Element &&
      target.closest('[data-scope="carousel"][data-part="root"]') === root &&
      target.matches(":focus-visible")
    )
      arm(false)
  }
  const reduce = () => {
    if (motion?.matches && config.enabled) arm(false)
  }
  return {
    mount(element: HTMLElement) {
      root = element
      view = element.ownerDocument.defaultView
      motion = view?.matchMedia?.("(prefers-reduced-motion: reduce)")
      hovered = element.matches(":hover")
      element.addEventListener("mouseenter", enter)
      element.addEventListener("mouseleave", leave)
      element.addEventListener("focusin", focus)
      element.ownerDocument.addEventListener("visibilitychange", schedule)
      motion?.addEventListener("change", reduce)
      arm(config.enabled && !motion?.matches)
      return () => {
        clear()
        element.removeEventListener("mouseenter", enter)
        element.removeEventListener("mouseleave", leave)
        element.removeEventListener("focusin", focus)
        element.ownerDocument.removeEventListener("visibilitychange", schedule)
        motion?.removeEventListener("change", reduce)
        root = undefined
        view = null
        motion = undefined
      }
    },
    update(next: RotationOptions) {
      if (next.enabled !== config.enabled) {
        config = next
        arm(next.enabled && !motion?.matches)
      } else if (
        next.count !== config.count ||
        next.interval !== config.interval ||
        next.pauseOnHover !== config.pauseOnHover
      ) {
        config = next
        schedule()
      }
    },
    reset: schedule,
    toggle: () => arm(!armed),
  }
}
