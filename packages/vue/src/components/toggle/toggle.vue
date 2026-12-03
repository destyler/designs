<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { resolveSlotClass } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { Toggle as Primitive } from '@destyler-kit/vue'
import { validateAccessibleText } from '../../../../shared/accessible-text'
import type { ToggleProps } from '../../../../shared/Toggle'

defineOptions({ inheritAttrs: false })
const props = withDefaults(defineProps<Omit<ToggleProps, 'onPressedChange'>>(), {
  pressed: undefined, defaultPressed: undefined, disabled: undefined,
})
const emit = defineEmits<{ 'update:pressed': [value: boolean]; pressedChange: [value: boolean] }>()
function change(pressed: boolean) {
  emit('update:pressed', pressed)
  emit('pressedChange', pressed)
}
const element=ref<HTMLDivElement>()
const readyRoot=computed(()=>resolveRootApi(props.rootProps))
watch([()=>props.rootRef,element],([callback,node],_,onCleanup)=>{const cleanup=attachRootRef(callback,node);if(cleanup)onCleanup(cleanup)},{flush:'post'})
</script>

<template>
  <div ref="element" :class="readyRoot.className" v-bind="readyRoot.attributes">
    <Primitive.Root :class="resolveSlotClass(props.slotProps,'root')" :model-value="pressed" :default-pressed="defaultPressed" :disabled="disabled" @pressed-change="change">
      {{ validateAccessibleText(label, 'Toggle', 'label') }}
    </Primitive.Root>
  </div>
</template>
