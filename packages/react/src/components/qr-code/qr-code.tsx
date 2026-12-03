import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { QrCode as Primitive } from '@destyler-kit/react'
import { prepareQRCode, qrEncoding } from './model'
import type { QRCodeProps } from './types'

export function QRCode(props: QRCodeProps) {
  const { value, label, size } = prepareQRCode(props)
  return <Primitive.Root className={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-qr-code')} {...resolveRecipeApi("qr-code", {})} value={value} encoding={qrEncoding}>
    <Primitive.Frame className={resolveSlotClass(props.slotProps, 'frame')} role="img" aria-label={label} width={size} height={size} shapeRendering="crispEdges" style={{ backgroundColor: '#fff' }}>
      <Primitive.Pattern className={resolveSlotClass(props.slotProps, 'pattern')} fill="#111827" />
    </Primitive.Frame>
  </Primitive.Root>
}
