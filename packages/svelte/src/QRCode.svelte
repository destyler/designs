<script lang="ts">
  import { resolveSlotClass } from '../../shared/component-api'
  import { QrCode as Primitive } from '@destyler-kit/svelte/qr-code'
  import { prepareQRCode, qrEncoding, type QRCodeProps } from '../../shared/QRCode'

  const props: QRCodeProps = $props()
  const code = $derived(prepareQRCode(props))
</script>

<Primitive.Root class={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-qr-code')} value={code.value} encoding={qrEncoding}>
  <Primitive.Frame class={resolveSlotClass(props.slotProps, 'frame')} role="img" aria-label={code.label} width={code.size} height={code.size}
    shape-rendering="crispEdges" style="background-color:#fff">
    <Primitive.Pattern class={resolveSlotClass(props.slotProps, 'pattern')} fill="#111827" />
  </Primitive.Frame>
</Primitive.Root>
