<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { computed, useId, onBeforeUnmount, watch } from 'vue'
import { Menu as Primitive } from '@destyler-kit/vue'
import { allowMenuTab, createMenuHoverIntent, emitMenuSelection, matchMenuClick, menuPosition, prepareMenu, preserveMenuOutsideFocus } from './model'
import type { MenuProps } from './types'

const props = defineProps<Omit<MenuProps, 'onSelect' | 'onOpenChange'>>()
const emit = defineEmits<{ select: [value: string]; openChange: [open: boolean] }>()
const id = useId()
const intent = createMenuHoverIntent()
watch(() => props.triggerMode, mode => intent.mode(mode), { immediate: true })
onBeforeUnmount(intent.dispose)
const entries = computed(() => prepareMenu(props.trigger, props.items, id))
</script>

<template>
  <Primitive.Root :positioning="menuPosition" close-on-select loop-focus
    @select="emitMenuSelection(entries, $event.value, value => emit('select', value))"
    @open-change="intent.changed($event.open); emit('openChange', $event.open)" @focus-outside="event => { if (!intent.outside(event)) preserveMenuOutsideFocus(event) }">
    <Primitive.Context v-slot="api">
      <div :class="resolveSlotClass(props.slotProps, 'root', 'rd-component rd-menu')" v-bind="resolveRecipeApi('menu', props)" @pointerenter="intent.enter($event, api)" @pointerleave="intent.leave($event, api)" @pointerdown.capture="intent.pointerDown" @focusin="intent.focus"
        @click.capture="intent.click($event); matchMenuClick($event, api)" @keydown.capture="intent.keyboard(); allowMenuTab($event)">
        <Primitive.Trigger :class="resolveSlotClass(props.slotProps, 'trigger')" :disabled="entries.every(item => item.disabled)">
          {{ trigger }}<span aria-hidden="true">⌄</span>
        </Primitive.Trigger>
        <Primitive.Positioner :class="resolveSlotClass(props.slotProps, 'positioner')">
          <Primitive.Content :class="resolveSlotClass(props.slotProps, 'content')">
            <Primitive.Item :class="resolveSlotClass(props.slotProps, 'item')" v-for="item in entries" :key="item.id" :value="item.id" :value-text="item.label" :disabled="item.disabled">
              {{ item.label }}
            </Primitive.Item>
          </Primitive.Content>
        </Primitive.Positioner>
      </div>
    </Primitive.Context>
  </Primitive.Root>
</template>
