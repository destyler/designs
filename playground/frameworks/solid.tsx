/** @jsxImportSource solid-js */
import { createComponent, createSignal, mergeProps, type Component } from 'solid-js'
import { render } from 'solid-js/web'
import * as components from '../../packages/solid/src'
import { componentFor, controlledProps, initialControlledValue, mountedDemo, type DemoArgs, type Mount } from '../demo-types'

export const mountDemo: Mount = (target, name, { args, child, slots, action, controlled, anchors }) => {
  const DemoComponent = componentFor<Component>(components, name)
  const controller = action ? components.createToastController() : undefined
  const [current, setCurrent] = createSignal<DemoArgs>({ ...args })
  const [value, setValue] = createSignal(initialControlledValue(controlled, args))
  const forId = () => name === 'Label' ? current().for as string | undefined : undefined

  const dispose = render(() => <>
    {name === 'Separator' && <p>Workspace details</p>}
    {anchors && <div class="rd-demo-anchors">{anchors.map(anchor => <button type="button" id={anchor.id} class="rd-component rd-button">{anchor.label}</button>)}</div>}
    {createComponent(DemoComponent, mergeProps(current, slots ?? {}, () => controlledProps(controlled, value(), setValue), {
      ...(controller ? { controller } : {}),
      get children() { return typeof child === 'string' ? child : child ? <components.Field {...child.args} /> : undefined },
    }))}
    {controlled && <output aria-label="Current value">{String(value())}</output>}
    {name === 'Separator' && <p>Notification preferences</p>}
    {forId() && <input id={forId()} class="rd-component rd-input" />}
    {action && <button type="button" class="rd-component rd-button" onClick={() => controller?.show(action.message)}>{action.label}</button>}
  </>, target)
  return mountedDemo(dispose, next => {
    const requested = initialControlledValue(controlled, next)
    if (requested !== initialControlledValue(controlled, current())) setValue(requested)
    setCurrent(next)
  })
}
