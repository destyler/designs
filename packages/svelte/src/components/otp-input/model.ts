export function otpDigitCount(length = 6) {
  if (!Number.isInteger(length) || length < 1 || length > 12) {
    throw new Error("Ready OTPInput: length must be an integer from 1 to 12.")
  }
  return length
}

export function otpLabel(label: string) {
  if (typeof label !== "string" || !label.trim())
    throw new Error("Ready OTPInput: label must contain non-whitespace text.")
  return label
}

function validOtpDigits(
  length: number,
  values: readonly (string | undefined)[],
) {
  return (
    values.length <= length &&
    values.every(
      (value) =>
        value === undefined ||
        (typeof value === "string" && /^[0-9]?$/.test(value)),
    )
  )
}

export function otpDigits(
  length: number,
  values?: readonly (string | undefined)[],
) {
  if (values && !validOtpDigits(length, values)) {
    throw new Error(
      "Ready OTPInput: value must contain only single ASCII digits or blanks, up to length.",
    )
  }
  return Array.from({ length }, (_, index) => values?.[index] ?? "")
}

export function otpProposedDigits(length: number, values: readonly string[]) {
  if (validOtpDigits(length, values)) return otpDigits(length, values)
}

export function otpPaste(
  event: ClipboardEvent,
  digits: string[],
  index: number,
  entryMode?: "positional" | "first-empty",
) {
  if (event.defaultPrevented) return
  event.preventDefault()
  const text = event.clipboardData?.getData("text/plain").trim()
  if (!text || !/^[0-9]+$/.test(text)) return
  const start = otpEntryIndex(digits, index, entryMode)
  const next = [...digits]
  index = start
  for (let i = 0; i < text.length && index + i < next.length; i++)
    next[index + i] = text[i]
  return next
}

export function otpComplete(digits: readonly string[]) {
  return digits.every((digit) => digit !== "")
}

export function syncOtpDigits(
  container: HTMLElement | undefined | null,
  digits: readonly string[],
) {
  container
    ?.querySelectorAll<HTMLInputElement>(
      '[data-scope="otp-input"][data-part="input"]',
    )
    .forEach((input, index) => {
      const digit = digits[index] ?? ""
      if (input.value !== digit) input.value = digit
    })
}

export function watchOtpReset(container: HTMLElement, restore: () => void) {
  const form = container.closest("form")
  let active = true
  const reset = (event: Event) =>
    queueMicrotask(() => {
      if (active && !event.defaultPrevented) restore()
    })
  form?.addEventListener("reset", reset)
  return () => {
    active = false
    form?.removeEventListener("reset", reset)
  }
}

export function otpEntryIndex(
  digits: readonly string[],
  index: number,
  mode?: "positional" | "first-empty",
) {
  if (mode !== "first-empty") return index
  const earlier = digits.findIndex((digit, i) => !digit && i <= index)
  return earlier < 0 ? index : earlier
}

export function focusOtpEntry(
  container: HTMLElement | undefined | null,
  index: number,
) {
  if (!container) return
  const inputs = container.querySelectorAll<HTMLInputElement>(
    '[data-scope="otp-input"][data-part="input"]',
  )
  const target = inputs[Math.min(index, inputs.length - 1)]
  if (!target || target.disabled) return
  target.focus({ preventScroll: true })
  target.select()
}

type OtpEntryState = {
  mode?: "positional" | "first-empty"
  disabled?: boolean
  digits: readonly string[]
  change: (next: string[]) => void
}

/** Only redirect an insertion when there is an earlier gap. All normal
 * positional edits, deletion, navigation and validation remain Kit-owned. */
export function watchOtpEntry(
  container: HTMLElement,
  getState: () => OtpEntryState,
) {
  let active = true
  let frame: number | undefined
  const view = container.ownerDocument.defaultView
  function redirect(event: InputEvent, before: boolean) {
    const state = getState()
    if (
      !active ||
      state.disabled ||
      state.mode !== "first-empty" ||
      event.defaultPrevented ||
      event.isComposing
    )
      return
    const target = event.target
    if (
      !(target instanceof HTMLInputElement) ||
      !target.matches('[data-scope="otp-input"][data-part="input"]')
    )
      return
    const inputs = Array.from(
      container.querySelectorAll<HTMLInputElement>(
        '[data-scope="otp-input"][data-part="input"]',
      ),
    )
    const index = inputs.indexOf(target)
    const start = otpEntryIndex(state.digits, index, state.mode)
    if (index < 0 || start === index || (before && !event.cancelable)) return
    if (event.inputType && !event.inputType.startsWith("insert")) return
    const text = event.data ?? (before ? "" : target.value)
    if (!text || !/^[0-9]+$/.test(text)) return
    event.preventDefault()
    event.stopPropagation()
    target.value = state.digits[index] ?? ""
    const next = [...state.digits]
    for (
      let offset = 0;
      offset < text.length && start + offset < next.length;
      offset++
    )
      next[start + offset] = text[offset]
    state.change(next)
    if (frame !== undefined) view?.cancelAnimationFrame(frame)
    frame = view?.requestAnimationFrame(() => {
      if (!active || !container.isConnected) return
      const current = getState()
      syncOtpDigits(container, current.digits)
      if (container.contains(container.ownerDocument.activeElement))
        focusOtpEntry(container, start + text.length)
    })
  }
  const beforeInput = (event: Event) => redirect(event as InputEvent, true)
  const input = (event: Event) => redirect(event as InputEvent, false)
  container.addEventListener("beforeinput", beforeInput, true)
  container.addEventListener("input", input, true)
  return () => {
    active = false
    if (frame !== undefined) view?.cancelAnimationFrame(frame)
    container.removeEventListener("beforeinput", beforeInput, true)
    container.removeEventListener("input", input, true)
  }
}
