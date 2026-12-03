/** Legacy shared model compatibility. New framework adapters own their DOM contracts. */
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
/** Native focus targets are distinct from the outer layout wrapper. */
export interface ReadyInputRefOptions {
  inputRef?: (element: HTMLInputElement | null) => void
}
export interface ReadyTriggerRefOptions {
  triggerRef?: (element: HTMLButtonElement | null) => void
}
