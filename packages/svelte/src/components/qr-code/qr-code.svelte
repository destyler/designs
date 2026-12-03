<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import { QrCode as Primitive } from '@destyler-kit/svelte/qr-code'
  import { prepareQRCode, qrEncoding } from './model.js'
import type { QRCodeProps } from './types.js'

  const props: QRCodeProps = $props()
  const code = $derived(prepareQRCode(props))
</script>

<Primitive.Root class={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-qr-code')} {...resolveRecipeApi("qr-code", {})} value={code.value} encoding={qrEncoding}>
  <Primitive.Frame class={resolveSlotClass(props.slotProps, 'frame')} role="img" aria-label={code.label} width={code.size} height={code.size}
    shape-rendering="crispEdges" style="background-color:#fff">
    <Primitive.Pattern class={resolveSlotClass(props.slotProps, 'pattern')} fill="#111827" />
  </Primitive.Frame>
</Primitive.Root>
