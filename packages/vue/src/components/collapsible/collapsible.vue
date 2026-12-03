<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { computed } from 'vue';
import { Collapsible as Primitive } from '@destyler-kit/vue';
import type { CollapsibleProps } from './types';
import { validateAccessibleText } from '../../utils/accessible-text';

const props = withDefaults(defineProps<Omit<CollapsibleProps, 'onOpenChange'>>(), {
  open: undefined, defaultOpen: undefined, disabled: undefined,
});
const emit = defineEmits<{ 'update:open': [open: boolean]; openChange: [open: boolean] }>();
const text = computed(() => validateAccessibleText(props.trigger, 'Collapsible', 'trigger'));
function change({ open }: { open: boolean }) {
  emit('update:open', open);
  emit('openChange', open);
}
</script>

<template>
  <div class="rd-component" v-bind="resolveRecipeApi('collapsible', props)">
    <Primitive.Root :class="resolveSlotClass(props.slotProps, 'root')" :open="open" :default-open="defaultOpen" :disabled="disabled" @open-change="change">
      <Primitive.Trigger :class="resolveSlotClass(props.slotProps, 'trigger', 'rd-button')" :disabled="disabled">{{ text }}</Primitive.Trigger>
      <Primitive.Content :class="resolveSlotClass(props.slotProps, 'content')"><slot /></Primitive.Content>
    </Primitive.Root>
  </div>
</template>
