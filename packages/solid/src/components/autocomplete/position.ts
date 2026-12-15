export type AutocompletePosition = {
  side: "top" | "bottom"
  strategy: "fixed" | "absolute"
  x: number
  y: number
  width: number
  availableHeight: number
}

function establishesFixedContainingBlock(style: CSSStyleDeclaration) {
  return (
    [
      style.transform,
      style.translate,
      style.rotate,
      style.scale,
      style.perspective,
      style.filter,
      style.backdropFilter,
    ].some((value) => value && value !== "none") ||
    /(?:^|\s)(?:strict|content|layout|paint)(?:$|\s)/.test(style.contain) ||
    style.contentVisibility === "auto" ||
    style.willChange
      .split(",")
      .some((part) =>
        /^(transform|translate|rotate|scale|perspective|filter|backdrop-filter|contain|content-visibility)$/.test(
          part.trim(),
        ),
      )
  )
}

/** Observe the focused control, not the list: changing popup height must not
 * resize the anchor or cause an observer loop. Keep the popup in recipe scope. */
export function observeAutocompletePosition(
  input: HTMLInputElement,
  onPosition: (position: AutocompletePosition) => void,
) {
  const win = input.ownerDocument.defaultView
  if (!win) return () => {}
  const viewport = win.visualViewport
  const control = input.parentElement ?? input
  let previous: AutocompletePosition | undefined
  let frame: number | undefined
  const gutter = 8
  const gap = 6 // Element Plus reserves the other 6px in its arrow styling.
  function read() {
    frame = undefined
    if (!input.isConnected || !win) return
    const rect = control.getBoundingClientRect()
    const left = viewport?.offsetLeft ?? 0
    const viewportTop = viewport?.offsetTop ?? 0
    const right = left + (viewport?.width ?? win.innerWidth)
    const bottom = viewportTop + (viewport?.height ?? win.innerHeight)
    const above = Math.max(0, rect.top - viewportTop - gutter - gap)
    const below = Math.max(0, bottom - rect.bottom - gutter - gap)
    const side = below < 190 && above > below ? "top" : "bottom"
    const width = Math.min(rect.width, Math.max(0, right - left - 2 * gutter))
    let strategy: AutocompletePosition["strategy"] = "fixed"
    for (
      let ancestor = control.parentElement;
      ancestor;
      ancestor = ancestor.parentElement
    ) {
      // Viewport coordinates are wrong inside a transformed containing block
      // (e.g. an animating Dialog); retain the correct in-tree anchor there.
      if (establishesFixedContainingBlock(win.getComputedStyle(ancestor))) {
        strategy = "absolute"
        break
      }
    }
    const next: AutocompletePosition = {
      side,
      strategy,
      x: Math.max(left + gutter, Math.min(rect.left, right - gutter - width)),
      y: side === "top" ? rect.top - gap : rect.bottom + gap,
      width,
      availableHeight: side === "top" ? above : below,
    }
    if (
      previous &&
      next.side === previous.side &&
      next.strategy === previous.strategy &&
      next.x === previous.x &&
      next.y === previous.y &&
      next.width === previous.width &&
      next.availableHeight === previous.availableHeight
    )
      return
    previous = next
    onPosition(next)
  }
  function schedule() {
    if (frame === undefined) frame = win!.requestAnimationFrame(read)
  }
  const observer =
    typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(schedule)
      : undefined
  observer?.observe(control)
  win.addEventListener("resize", schedule, { passive: true })
  win.addEventListener("scroll", schedule, { capture: true, passive: true })
  viewport?.addEventListener("resize", schedule)
  viewport?.addEventListener("scroll", schedule)
  read()
  return () => {
    observer?.disconnect()
    win.removeEventListener("resize", schedule)
    win.removeEventListener("scroll", schedule, true)
    viewport?.removeEventListener("resize", schedule)
    viewport?.removeEventListener("scroll", schedule)
    if (frame !== undefined) win.cancelAnimationFrame(frame)
  }
}

export function autocompletePositionStyles(
  position: AutocompletePosition | undefined,
) {
  if (!position) return undefined
  return {
    "--rd-autocomplete-left": position.x + "px",
    "--rd-autocomplete-top": position.y + "px",
    "--rd-autocomplete-width": position.width + "px",
    "--available-height": position.availableHeight + "px",
  }
}
