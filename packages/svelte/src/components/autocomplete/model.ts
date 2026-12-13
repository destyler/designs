import {
  observeAutocompletePosition,
  type AutocompletePosition,
} from "./position.js"
import { registerTooltipEscape } from "../../utils/tooltip-escape.js"
import type { AutocompleteProps, AutocompleteSuggestion } from "./types.js"

export interface AutocompleteState {
  local: string
  composing: string | undefined
  phase: "idle" | "loading" | "ready" | "empty" | "error"
  items: readonly AutocompleteSuggestion[]
  active: number
}
export function initialAutocomplete(local = ""): AutocompleteState {
  return { local, composing: undefined, phase: "idle", active: -1, items: [] }
}

export function createAutocomplete(
  props: () => AutocompleteProps,
  state: () => AutocompleteState,
  apply: (next: AutocompleteState) => void,
  onPosition: (position: AutocompletePosition) => void,
) {
  let pending:
    | { abort: AbortController; timer?: ReturnType<typeof setTimeout> }
    | undefined
  let focused = false
  let inputElement: HTMLInputElement | undefined
  let stopPosition: (() => void) | undefined
  let escape: ReturnType<typeof registerTooltipEscape> | undefined
  let queryText: string | undefined
  function update(patch: Partial<AutocompleteState>) {
    apply({ ...state(), ...patch })
  }
  function invalidate() {
    if (!pending) return
    const { abort, timer } = pending
    pending = undefined
    clearTimeout(timer)
    abort.abort()
  }
  function releasePosition() {
    stopPosition?.()
    stopPosition = undefined
  }
  function close() {
    releasePosition()
    queryText = undefined
    invalidate()
    update({ phase: "idle", active: -1, items: [] })
  }
  function value() {
    return props().value ?? state().local
  }
  function enabled() {
    return !(props().disabled || props().readOnly)
  }
  function query(text: string) {
    invalidate()
    if (!enabled() || !focused) return
    if (inputElement)
      stopPosition ??= observeAutocompletePosition(inputElement, onPosition)
    queryText = text
    const abort = new AbortController()
    const request: NonNullable<typeof pending> = { abort }
    pending = request
    update({ phase: "loading", active: -1, items: [] })
    escape?.opened()
    const isCurrent = () =>
      pending === request && focused && enabled() && value() === text
    const delay = props().debounce ?? 300
    request.timer = setTimeout(
      async () => {
        if (!isCurrent()) {
          if (pending === request) close()
          return
        }
        try {
          const items = await props().getSuggestions(text, abort.signal)
          if (!isCurrent()) {
            if (pending === request) close()
            return
          }
          const snapshot = items.filter((row) => typeof row.value === "string")
          pending = undefined
          update({
            phase: snapshot.length ? "ready" : "empty",
            items: snapshot,
            active: -1,
          })
        } catch {
          if (!isCurrent()) {
            if (pending === request) close()
            return
          }
          pending = undefined
          update({ phase: "error", items: [], active: -1 })
        }
      },
      Number.isFinite(delay) ? Math.max(0, delay) : 300,
    )
  }
  function commit(next: string) {
    if (props().value === undefined) update({ local: next })
    props().onValueChange?.(next)
  }
  let compositionEnd: string | undefined
  function input(next: string, composing = false) {
    if (!enabled()) return
    if (composing || state().composing !== undefined) {
      update({ composing: next })
      return
    }
    if (compositionEnd === next) {
      compositionEnd = undefined
      return
    }
    compositionEnd = undefined
    commit(next)
    query(next)
  }
  function choose(index: number) {
    if (queryText !== value()) {
      close()
      return
    }
    const row = state().items[index]
    if (!enabled() || !row || row.disabled) return
    close()
    commit(row.value)
    props().onSelect?.(row)
  }
  function key(
    event: Pick<
      KeyboardEvent,
      "key" | "keyCode" | "preventDefault" | "stopPropagation"
    >,
    input: HTMLInputElement,
    composing: boolean,
  ) {
    if (
      !enabled() ||
      composing ||
      event.keyCode === 229 ||
      state().composing !== undefined
    )
      return
    const { phase, items, active } = state()
    if (event.key === "Tab" && phase !== "idle") {
      // Some browsers retain focus when the input is the document's only
      // tab stop. Dismiss independently of blur, without trapping Tab.
      close()
    } else if (event.key === "Escape" && popupVisible()) {
      close()
      event.preventDefault()
      event.stopPropagation()
    } else if (event.key === "Enter" && active >= 0) {
      event.preventDefault()
      choose(active)
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      const direction = event.key === "ArrowDown" ? 1 : -1
      if (phase === "idle") {
        query(value())
        event.preventDefault()
      } else if (items.length) {
        const start = active >= 0 ? active : direction > 0 ? -1 : items.length
        let next = start + direction
        while (items[next]?.disabled) next += direction
        if (items[next]) {
          update({ active: next })
          const id = input.getAttribute("aria-controls")
          if (id)
            input.ownerDocument
              .getElementById(id + "-" + next)
              ?.scrollIntoView({ block: "nearest" })
        }
        event.preventDefault()
      }
    }
  }
  function popupVisible() {
    return (
      focused &&
      enabled() &&
      state().composing === undefined &&
      (state().phase === "ready" ||
        autocompleteStatus(state(), props()) !== undefined)
    )
  }
  function releaseEscape() {
    escape?.dispose()
    escape = undefined
  }
  return {
    focus(input: HTMLInputElement) {
      focused = true
      inputElement = input
      releaseEscape()
      escape = registerTooltipEscape(input, {
        visible: popupVisible,
        focused: () => input.ownerDocument.activeElement === input,
        active: () => input.ownerDocument.activeElement === input,
        dismiss: close,
      })
      if ((props().openOnFocus ?? true) && state().phase === "idle")
        query(value())
    },
    blur() {
      focused = false
      inputElement = undefined
      compositionEnd = undefined
      releaseEscape()
      close()
      if (state().composing !== undefined) update({ composing: undefined })
    },
    unavailable: close,
    synchronize(external: string | undefined) {
      if (
        external !== undefined &&
        queryText !== undefined &&
        queryText !== external
      )
        close()
    },
    input,
    key,
    choose,
    hover(index: number) {
      if (state().items[index] && !state().items[index].disabled)
        update({ active: index })
    },
    compositionStart() {
      compositionEnd = undefined
      close()
      update({ composing: value() })
    },
    compositionEnd(text: string) {
      update({ composing: undefined })
      if (!enabled()) return
      compositionEnd = text
      commit(text)
      query(text)
    },
    dispose() {
      focused = false
      inputElement = undefined
      releaseEscape()
      releasePosition()
      invalidate()
    },
  }
}
export function autocompleteStatus(
  state: AutocompleteState,
  props: AutocompleteProps,
) {
  if (state.phase === "loading")
    return props.loadingMessage ?? "Loading suggestions"
  if (state.phase === "empty") return props.emptyMessage
  if (state.phase === "error")
    return props.errorMessage ?? "Could not load suggestions"
  return undefined
}
