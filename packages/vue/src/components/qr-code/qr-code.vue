<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { computed } from 'vue'
import { QrCode as Primitive } from '@destyler-kit/vue'
import { prepareQRCode, qrEncoding } from './model'
import type { QRCodeProps } from './types'

const props = defineProps<QRCodeProps>()
const code = computed(() => prepareQRCode(props))
</script>

<template>
  <Primitive.Root :class="resolveSlotClass(props.slotProps, 'root', 'rd-component rd-qr-code')" v-bind="resolveRecipeApi('qr-code', {})" :model-value="code.value" :encoding="qrEncoding">
    <Primitive.Frame :class="resolveSlotClass(props.slotProps, 'frame')" role="img" :aria-label="code.label" :width="code.size" :height="code.size" shape-rendering="crispEdges" style="background-color:#fff">
      <Primitive.Pattern :class="resolveSlotClass(props.slotProps, 'pattern')" fill="#111827" />
    </Primitive.Frame>
  </Primitive.Root>
</template>
