import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { createMemo } from 'solid-js'
import { QrCode as Primitive } from '@destyler-kit/solid/qr-code'
import { prepareQRCode, qrEncoding } from './model'
import type { QRCodeProps } from './types'

export function QRCode(props: QRCodeProps) {
  const code = createMemo(() => prepareQRCode(props))
  return <Primitive.Root class={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-qr-code')} {...resolveRecipeApi("qr-code", {})} value={code().value} encoding={qrEncoding}>
    <Primitive.Frame class={resolveSlotClass(props.slotProps, 'frame')} role="img" aria-label={code().label} width={code().size} height={code().size}
      shape-rendering="crispEdges" style={{ 'background-color': '#fff' }}>
      <Primitive.Pattern class={resolveSlotClass(props.slotProps, 'pattern')} fill="#111827" />
    </Primitive.Frame>
  </Primitive.Root>
}
