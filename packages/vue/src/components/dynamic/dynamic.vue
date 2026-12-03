<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { computed, ref, useId } from 'vue';
import { Dynamic as Primitive } from '@destyler-kit/vue';
import { addDynamicTag, dynamicHint, dynamicTranslations, resolveDynamic } from './model'
import type { DynamicProps } from './types';

defineOptions({ inheritAttrs: false });
const props = defineProps<Omit<DynamicProps, 'onValueChange'>>();
const emit = defineEmits<{ valueChange: [value: readonly string[]] }>();
const hintId = useId();
const rejected = ref(false);
const config = computed(() => resolveDynamic(props));
function change({ value }: { value: string[] }) {
  rejected.value = false;
  emit('valueChange', [...value]);
}
</script>

<template>
  <Primitive.Root v-bind="resolveRecipeApi('dynamic', props)" :class="resolveSlotClass(props.slotProps,'root','rd-component rd-dynamic')" :default-value="config.defaultValue" :disabled="disabled"
    :name="name" :max="config.maxTags" :max-length="config.maxLength" :validate="config.validate" delimiter=""
    :editable="false" :translations="dynamicTranslations" @value-invalid="rejected = true" @value-change="change">
    <Primitive.Label :class="resolveSlotClass(props.slotProps,'label')">{{ label }}</Primitive.Label>
    <Primitive.Control :class="resolveSlotClass(props.slotProps,'control')">
      <Primitive.Context v-slot="api">
        <Primitive.Item :class="resolveSlotClass(props.slotProps,'item')" v-for="(value, index) in api.value" :key="value" :value="value" :index="index">
          <Primitive.ItemPreview :class="resolveSlotClass(props.slotProps,'itemPreview')">
            <Primitive.ItemText :class="resolveSlotClass(props.slotProps,'itemText')">{{ value }}</Primitive.ItemText>
            <Primitive.ItemDeleteTrigger :class="resolveSlotClass(props.slotProps,'itemDeleteTrigger')"><span aria-hidden="true">×</span></Primitive.ItemDeleteTrigger>
          </Primitive.ItemPreview>
        </Primitive.Item>
        <Primitive.Input :class="resolveSlotClass(props.slotProps,'input')" :aria-describedby="hintId" enterkeyhint="done" />
        <button :class="resolveSlotClass(props.slotProps,'addTrigger','rd-dynamic-add')" type="button" :disabled="disabled || api.count >= config.maxTags || !api.inputValue"
          @click="addDynamicTag(api, config.maxTags)">Add</button>
        <Primitive.ClearTrigger :class="resolveSlotClass(props.slotProps,'clearTrigger')">Clear all</Primitive.ClearTrigger>
        <span aria-hidden="true" :class="resolveSlotClass(props.slotProps,'count','rd-dynamic-count')">{{ api.count }}/{{ config.maxTags }}</span>
      </Primitive.Context>
    </Primitive.Control>
    <p :class="resolveSlotClass(props.slotProps,'hint','rd-dynamic-hint')" :id="hintId">{{ dynamicHint }} Limit: {{ config.maxTags }}.</p>
    <p :class="resolveSlotClass(props.slotProps,'error','rd-dynamic-error')" role="status">{{ rejected ? 'Use a unique tag within the length limit.' : '' }}</p>
    <Primitive.HiddenInput />
  </Primitive.Root>
</template>
