<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { computed, onBeforeUnmount, ref, useId } from 'vue';
import { useHoverCard, usePresence } from '@destyler-kit/vue';
import { createHoverCardIntent, hoverCardPart, hoverCardPositioning, hoverCardTiming, resolveHoverCard } from './model'
import type { HoverCardProps } from './types';

defineOptions({ inheritAttrs: false });
const props = defineProps<HoverCardProps>();
const config = computed(() => resolveHoverCard(props));
const descriptionId = useId();
const open = ref(false);
const intent = createHoverCardIntent(value => { open.value = value; });
onBeforeUnmount(intent.dispose);
const presence = usePresence(computed(() => ({ present: open.value })));
const api = useHoverCard({ get open() { return open.value; }, positioning: hoverCardPositioning, ...hoverCardTiming,
  onOpenChange: ({ open: next }) => { if (!next) intent.dismiss(); } });
function onKeyDown(event: KeyboardEvent) {
  if (intent.escape(event.key, event.defaultPrevented, event.isComposing)) event.preventDefault();
}
</script>

<template>
  <span :class="resolveSlotClass(props.slotProps, 'root', 'rd-component rd-hover-card')" v-bind="resolveRecipeApi('hover-card', { size: props.size })">
    <a :class="resolveSlotClass(props.slotProps, 'trigger')" v-bind="hoverCardPart(api.getTriggerProps())" :href="config.href" :aria-describedby="descriptionId"
      @pointerenter="intent.enter('trigger', $event.pointerType)" @pointerleave="intent.leave('trigger', $event.pointerType)"
      @focus="intent.focus" @blur="intent.blur" @keydown="onKeyDown">{{ config.label }}</a>
    <span :id="descriptionId" hidden>{{ config.title ? `${config.title}. ` : '' }}{{ config.description }}</span>
    <span v-bind="api.getPositionerProps()" :class="resolveSlotClass(props.slotProps, 'positioner')">
      <span v-bind="{ ...hoverCardPart(api.getContentProps()), ...presence.presenceProps }" :inert="!open" :class="resolveSlotClass(props.slotProps, 'content')" aria-hidden="true"
        @pointerenter="intent.enter('card', $event.pointerType)" @pointerleave="intent.leave('card', $event.pointerType)">
        <strong data-rd-slot="hover-title" :class="resolveSlotClass(props.slotProps, 'title')" v-if="config.title">{{ config.title }}</strong>
        <span data-rd-slot="hover-description" :class="resolveSlotClass(props.slotProps, 'description')">{{ config.description }}</span>
      </span>
    </span>
  </span>
</template>
