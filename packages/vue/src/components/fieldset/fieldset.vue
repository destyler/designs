<script setup lang="ts">
import { resolveSlotClass } from '../../styled-system/recipe-contract'
import { useId } from 'vue'
import { Fieldset as Primitive } from '@destyler-kit/vue'
import { validateAccessibleText } from '../../../../shared/accessible-text'
import type { FieldsetProps } from '../../../../shared/Fieldset'

const props = withDefaults(defineProps<FieldsetProps>(), { disabled: undefined })
const descriptionId = useId()
</script>

<template>
  <Primitive.Root :class="resolveSlotClass(props.slotProps,'root','rd-component')" :disabled="disabled" :aria-describedby="description?.trim() ? descriptionId : undefined">
    <Primitive.Legend :class="resolveSlotClass(props.slotProps,'legend')">{{ validateAccessibleText(legend, 'Fieldset', 'legend') }}</Primitive.Legend>
    <p v-if="description?.trim()" :id="descriptionId" :class="resolveSlotClass(props.slotProps,'description','rd-description')">{{ description }}</p>
    <slot />
  </Primitive.Root>
</template>
