/** Native DOM binding for this framework adapter. */
/** Native wrapper customization; primitive-owned state/ARIA is not forwarded. */
export interface ReadyRootProps {
  id?: string
  className?: string
  title?: string
  data?: Readonly<Record<string, string | number | boolean | undefined>>
}
export interface ReadyRootOptions {
  rootProps?: ReadyRootProps
  /** The outer div, not a primitive control or hidden native input. */
  rootRef?: (element: HTMLDivElement | null) => void
}
const reservedData = new Set(["scope", "part", "state"])
export function resolveRootApi(props?: ReadyRootProps, base = "rd-component") {
  const attributes: Record<string, string | undefined> = {}
  if (typeof props?.id === "string") attributes.id = props.id
  if (typeof props?.title === "string") attributes.title = props.title
  for (const [key, value] of Object.entries(props?.data ?? {})) {
    if (
      !/^[a-z][a-z0-9-]*$/.test(key) ||
      reservedData.has(key) ||
      key.startsWith("rd-")
    )
      continue
    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    )
      attributes["data-" + key] = String(value)
  }
  const className =
    typeof props?.className === "string" ? props.className.trim() : ""
  return { attributes, className: [base, className].filter(Boolean).join(" ") }
}

/** Adapters call this after commit, and dispose before callback replacement/unmount. */
export function attachRootRef(
  callback: ReadyRootOptions["rootRef"],
  element: HTMLDivElement | undefined | null,
) {
  if (!callback || !element) return
  callback(element)
  return () => callback(null)
}

/** Native focus targets are distinct from the outer layout wrapper. */
export interface ReadyInputRefOptions {
  inputRef?: (element: HTMLInputElement | null) => void
}
export interface ReadyTriggerRefOptions {
  triggerRef?: (element: HTMLButtonElement | null) => void
}
const nativeControl = {
  checkbox: 'input[type="checkbox"]',
  switch: 'input[type="checkbox"]',
  select: 'button[data-scope="select"][data-part="trigger"]',
  dialog: 'button[data-scope="dialog"][data-part="trigger"]',
} as const
export type NativeControl = keyof typeof nativeControl
export type NativeElement<F extends NativeControl> = F extends
  | "checkbox"
  | "switch"
  ? HTMLInputElement
  : HTMLButtonElement
/** The pilot controls have one stable, always-mounted focus target. Never bind a nested Ready component. */
export function attachNativeRef<F extends NativeControl>(
  family: F,
  callback: ((element: NativeElement<F> | null) => void) | undefined,
  wrapper: HTMLDivElement | undefined | null,
) {
  if (!callback || !wrapper) return
  const element = [
    ...wrapper.querySelectorAll<NativeElement<F>>(nativeControl[family]),
  ].find((node) => node.closest(".rd-component") === wrapper)
  if (!element) return
  callback(element)
  return () => callback(null)
}
