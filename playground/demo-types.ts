import type { ToastMessage } from '../packages/react/src/components/toast/types'

export type Demo = {
  args: object
  child?: string | { component: 'Field'; args: { label: string; name: string; type: 'email' } }
  slots?: Record<string, string>
  action?: { label: string; message: ToastMessage }
  wide?: boolean
  /** Consumer-owned targets displayed beside a guided tour. */
  anchors?: readonly { id: string; label: string }[]
  /** Native Tooltip, AvatarGroup, Dialog and Popover composition. */
  tooltipComposition?: true
  /** Preserve the controlled NumberInput value while recording every native change request. */
  numberInputVeto?: boolean
  /** Real consumer-owned state and change callback, not a static value prop. */
  controlled?: ControlledDemo
  /** Fixed-size consumer content demonstrating independent scroll axes. */
  scrollContent?: { width: number; height: number; items: readonly string[] }
  /** Consumer layout example, not a component prop. */
  frame?: { width?: number; height?: number }
}

export type DemoArgs = Record<string, unknown>
export type ControlledDemo = 'select' | 'checkbox'
export type ControlledValue = string | boolean | undefined

export function initialControlledValue(mode: ControlledDemo | undefined, args: object): ControlledValue {
  const { value, checked } = args as DemoArgs
  return mode === 'select' ? (typeof value === 'string' ? value : '') :
    mode === 'checkbox' ? checked === true : undefined
}

export function controlledProps(
  mode: ControlledDemo | undefined,
  value: ControlledValue,
  change: (value: string | boolean) => void,
  vue = false,
): DemoArgs {
  if (mode === 'select')
    return { value, [vue ? 'onUpdate:value' : 'onValueChange']: change }
  if (mode === 'checkbox')
    return { checked: value, [vue ? 'onUpdate:checked' : 'onCheckedChange']: change }
  return {}
}

// Keep the callable disposal contract used by the native browser fixtures;
// updates replace props on the existing framework instance.
export type MountedDemo = (() => void | Promise<void>) & {
  update: (args: DemoArgs) => void
}
export type Mount = (target: HTMLElement, name: string, definition: Demo) => MountedDemo

export function mountedDemo(
  dispose: () => void | Promise<void>,
  update: MountedDemo['update'],
): MountedDemo {
  return Object.assign(dispose, { update })
}

// A missing public export should fail visibly, rather than falling back to
// another component or silently shipping an empty framework story.
export function componentFor<T>(components: object, name: string): T {
  const component = (components as Record<string, T>)[name]
  if (!component) throw new Error(`Ready Storybook: missing public export ${name}`)
  return component
}
