import { createElement, useEffect, useState, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
import { TooltipComposition } from './react.tooltip-composition'
import * as components from '../../packages/react/src'
import { componentFor, controlledProps, initialControlledValue, mountedDemo, type DemoArgs, type Mount } from '../demo-types'

export const mountDemo: Mount = (target, name, { args, child, slots, action, controlled, anchors, scrollContent, tooltipComposition }) => {
  const Component = componentFor<ComponentType<Record<string, unknown>>>(components, name)
  const root = createRoot(target)
  const controller = action ? components.createToastController() : undefined
  const content = scrollContent ? <div data-demo-scroll-content style={{ width: scrollContent.width, height: scrollContent.height, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', placeItems: 'center' }}>{scrollContent.items.map(item => <span key={item}>{item}</span>)}</div> : typeof child === 'string' ? child : child ? createElement(components.Field, child.args) : undefined

  function Consumer({ next }: { next: DemoArgs }) {
    const requested = initialControlledValue(controlled, next)
    const [value, setValue] = useState(requested)
    useEffect(() => setValue(requested), [requested])
    const props: Record<string, unknown> = { ...next, ...slots, ...controlledProps(controlled, value, setValue), ...(controller ? { controller } : {}) }
    const forId = name === 'Label' ? next.for as string | undefined : undefined
    if (forId) Object.assign(props, { for: undefined, htmlFor: forId })
    return <>
      {name === 'Separator' && <p>Workspace details</p>}
      {anchors && <div className="rd-demo-anchors">{anchors.map(anchor => <button type="button" id={anchor.id} className="rd-component rd-button" key={anchor.id}>{anchor.label}</button>)}</div>}
      {createElement(Component, props, content)}
      {controlled && <output aria-label="Current value">{String(value)}</output>}
      {name === 'Separator' && <p>Notification preferences</p>}
      {forId && <input id={forId} className="rd-component rd-input" />}
      {action && <button type="button" className="rd-component rd-button" onClick={() => controller?.show(action.message)}>{action.label}</button>}
    </>
  }
  function update(next: DemoArgs) {
    root.render(tooltipComposition ? <TooltipComposition /> : <Consumer next={next} />)
  }

  update({ ...args })
  return mountedDemo(() => root.unmount(), update)
}
