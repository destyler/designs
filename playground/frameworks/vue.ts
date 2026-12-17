import { createApp, h, ref, shallowRef, watch, type VNodeChild, type Component } from 'vue'
import { TooltipComposition } from './tooltip-composition-vue'
import * as components from '../../packages/vue/src'
import { componentFor, controlledProps, initialControlledValue, mountedDemo, type DemoArgs, type Mount } from '../demo-types'

let nextAppId = 0

export const mountDemo: Mount = (target, name, { args, child, slots, action, controlled, anchors, scrollContent, tooltipComposition }) => {
  const Component = componentFor<Component>(components, name)
  const controller = action ? components.createToastController() : undefined
  const current = shallowRef<DemoArgs>({ ...args })
  const provided: Record<string, () => VNodeChild> = Object.fromEntries(Object.entries(slots ?? {}).map(([key, value]) => [key, () => value]))
  if (scrollContent) provided.default = () => h('div', { 'data-demo-scroll-content': '', style: { width: `${scrollContent.width}px`, height: `${scrollContent.height}px`, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', placeItems: 'center' } }, scrollContent.items.map(item => h('span', { key: item }, item)))
  else if (child) provided.default = () => typeof child === 'string' ? child : h(components.Field, child.args)
  const app = createApp({
    setup() {
      const value = ref(initialControlledValue(controlled, args))
      watch(() => initialControlledValue(controlled, current.value), requested => { value.value = requested })
      return () => {
        if (tooltipComposition) return h(TooltipComposition)
        const forId = name === 'Label' ? current.value.for as string | undefined : undefined
        return [
          name === 'Separator' && h('p', 'Workspace details'),
          anchors && h('div', { class: 'rd-demo-anchors' }, anchors.map(anchor => h('button', { type: 'button', id: anchor.id, class: 'rd-component rd-button', key: anchor.id }, anchor.label))),
          h(Component, { ...current.value, ...controlledProps(controlled, value.value, next => { value.value = next }, true), ...(controller ? { controller } : {}) }, provided),
          controlled && h('output', { 'aria-label': 'Current value' }, String(value.value)),
          name === 'Separator' && h('p', 'Notification preferences'),
          forId && h('input', { id: forId, class: 'rd-component rd-input' }),
          action && h('button', { type: 'button', class: 'rd-component rd-button', onClick: () => controller?.show(action.message) }, action.label),
        ]
      }
    },
  })
  app.config.idPrefix = `ready-story-${++nextAppId}`
  app.mount(target)
  return mountedDemo(() => app.unmount(), next => { current.value = next })
}
