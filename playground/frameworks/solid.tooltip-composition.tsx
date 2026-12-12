/** @jsxImportSource solid-js */
import { createSignal } from 'solid-js'
import { Tooltip, AvatarGroup, Dialog, Popover } from '../../packages/solid/src'

export function TooltipComposition() {
  const [showOther, setShowOther] = createSignal(true)
  const items = [{ id: 'alice', alt: 'Alice' }, { id: 'bob', alt: 'Bob' }, { id: 'carol', alt: 'Carol' }]
  return <div data-composition style={{display:'grid', gap:'2.5rem'}}>
    <button type="button" onClick={() => setShowOther(!showOther())}>Toggle hover help</button>
    {showOther() && <Tooltip trigger="Hover help" text="Pointer help" />}
    <Tooltip trigger="Focus help" text="Keyboard help" />
    <AvatarGroup items={items} max={1} showOverflowTooltip />
    <Dialog trigger="Open modal" title="Modal"><Tooltip trigger="Modal help" text="Modal keyboard help" /></Dialog>
    <Popover trigger="Open popover" title="Popover"><Tooltip trigger="Popover help" text="Popover keyboard help" /></Popover>
  </div>
}
