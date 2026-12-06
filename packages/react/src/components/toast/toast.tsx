import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { useEffect, useRef, useState } from 'react'
import { Toast as Primitive, Toaster, createToaster } from '@destyler-kit/react'
import { bindToastHost, readyToastGroup, toastMessageView } from './model'
import type { ToastProps } from './types'
import { validateAccessibleText } from '../../utils/accessible-text'

export function Toast({ controller, label = 'Notifications', slotProps, rootProps, rootRef, size }: ToastProps) {
  const [toaster] = useState(() => createToaster(readyToastGroup))
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => bindToastHost(controller, toaster, host.current!), [controller, toaster])
  const readyRoot = resolveRootApi(rootProps,'rd-component rd-toast')
  useEffect(() => attachRootRef(rootRef, host.current), [rootRef])
  return <div className={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("toast", { size })} ref={host}>
    <Toaster className={resolveSlotClass(slotProps, 'region')} toaster={toaster} aria-label={validateAccessibleText(label, 'Toast', 'label')} aria-atomic={false}>
      {({ id, meta }) => {
        const message = toastMessageView(id, meta)
        return <Primitive.Root className={resolveSlotClass(slotProps, 'root')} data-rd-toast-tone={message.tone} role="group" aria-atomic={false} tabIndex={-1}
          aria-labelledby={message.titleId} aria-describedby={message.descriptionId}>
          <div data-rd-slot="toast-body" className={resolveSlotClass(slotProps, 'body')}>
            <Primitive.Title className={resolveSlotClass(slotProps, 'title')}>{message.title}</Primitive.Title>
            {message.description && <Primitive.Description className={resolveSlotClass(slotProps, 'description')}>{message.description}</Primitive.Description>}
          </div>
          <Primitive.CloseTrigger className={resolveSlotClass(slotProps, 'closeTrigger')} aria-label={message.closeLabel}><span aria-hidden="true">×</span></Primitive.CloseTrigger>
        </Primitive.Root>
      }}
    </Toaster>
  </div>
}
