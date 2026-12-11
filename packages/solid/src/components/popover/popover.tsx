import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { createMemo, createUniqueId, Show, type JSX, createEffect, onCleanup, untrack } from 'solid-js'
import { Popover as Primitive } from '@destyler-kit/solid/popover'
import { popoverPositioning, popoverText, popoverWidth } from './model'
import type { PopoverProps } from './types'

export type { PopoverProps } from './types'

export function Popover(props: PopoverProps & { children?: JSX.Element }) {
  const text = createMemo(() => popoverText(props.trigger, props.title, props.closeLabel, props.description))
  const id = createUniqueId()
  const ids = { title: `${id}-title`, description: `${id}-description` }
  let wrapper: HTMLDivElement | undefined
  const readyRoot = createMemo(() => resolveRootApi(props.rootProps,'rd-component rd-popover'))
  createEffect(() => { const callback=props.rootRef;const cleanup=untrack(()=>attachRootRef(callback,wrapper));if(cleanup)onCleanup(cleanup) })
  return <div class={readyRoot().className} {...readyRoot().attributes} {...resolveRecipeApi("popover", { size: props.size })} ref={wrapper}>
    <Primitive.Root open={props.open} defaultOpen={props.defaultOpen} modal={false} portalled={false}
      positioning={popoverPositioning(props.placement)} ids={ids} onOpenChange={event => props.onOpenChange?.(event.open)}>
      <Primitive.Trigger class={resolveSlotClass(props.slotProps, 'trigger', 'rd-button')}>{text().trigger}</Primitive.Trigger>
      <Primitive.Positioner class={resolveSlotClass(props.slotProps, 'positioner')}>
        <Primitive.Content style={{ "inline-size": popoverWidth(props.width) }} class={resolveSlotClass(props.slotProps, 'content')} aria-labelledby={text().title ? ids.title : undefined} aria-label={text().title ? undefined : text().trigger} aria-describedby={text().description ? ids.description : undefined}>
          <Show when={text().title}>{title => <Primitive.Title class={resolveSlotClass(props.slotProps, 'title')}>{title()}</Primitive.Title>}</Show>
          <Show when={text().description}>{description => <Primitive.Description class={resolveSlotClass(props.slotProps, 'description')}>{description()}</Primitive.Description>}</Show>
          <div class={resolveSlotClass(props.slotProps, 'body', 'rd-popover-body')}>{props.children}</div>
          <Show when={props.showClose !== false}><Primitive.CloseTrigger class={resolveSlotClass(props.slotProps, 'closeTrigger', 'rd-button')} aria-label={text().closeLabel}>{text().closeLabel}</Primitive.CloseTrigger></Show>
        </Primitive.Content>
        <Primitive.Arrow class={resolveSlotClass(props.slotProps, 'arrow')} aria-hidden="true">
          <Primitive.ArrowTip class={resolveSlotClass(props.slotProps, 'arrowTip')} />
        </Primitive.Arrow>
      </Primitive.Positioner>
    </Primitive.Root>
  </div>
}
