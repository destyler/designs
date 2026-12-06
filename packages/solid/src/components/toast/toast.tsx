import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { createEffect, onCleanup, createMemo, untrack } from 'solid-js'
import { Toast as Primitive, Toaster, createToaster } from '@destyler-kit/solid/toast'
import { bindToastHost, readyToastGroup, toastMessageView } from './model'
import type { ToastProps } from './types'
import { validateAccessibleText } from '../../utils/accessible-text'

export function Toast(props: ToastProps) {
  const toaster = createToaster(readyToastGroup)
  let host: HTMLDivElement | undefined
  createEffect(() => {
    const controller = props.controller
    if (host) onCleanup(bindToastHost(controller, toaster, host))
  })
  const readyRoot = createMemo(() => resolveRootApi(props.rootProps,'rd-component rd-toast'))
  createEffect(() => { const callback=props.rootRef;const cleanup=untrack(()=>attachRootRef(callback,host));if(cleanup)onCleanup(cleanup) })
  return <div class={readyRoot().className} {...readyRoot().attributes} {...resolveRecipeApi("toast", { size: props.size })} ref={element => { host = element }}>
    <Toaster class={resolveSlotClass(props.slotProps, 'region')} toaster={toaster} aria-label={validateAccessibleText(props.label ?? 'Notifications', 'Toast', 'label')} aria-atomic={false}>
      {options => {
        const message = toastMessageView(options().id, options().meta)
        return <Primitive.Root class={resolveSlotClass(props.slotProps, 'root')} data-rd-toast-tone={message.tone} role="group" aria-atomic={false} tabIndex={-1}
          aria-labelledby={message.titleId} aria-describedby={message.descriptionId}>
          <div data-rd-slot="toast-body" class={resolveSlotClass(props.slotProps, 'body')}>
            <Primitive.Title class={resolveSlotClass(props.slotProps, 'title')}>{message.title}</Primitive.Title>
            {message.description && <Primitive.Description class={resolveSlotClass(props.slotProps, 'description')}>{message.description}</Primitive.Description>}
          </div>
          <Primitive.CloseTrigger class={resolveSlotClass(props.slotProps, 'closeTrigger')} aria-label={message.closeLabel}><span aria-hidden="true">×</span></Primitive.CloseTrigger>
        </Primitive.Root>
      }}
    </Toaster>
  </div>
}
