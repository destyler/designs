<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { computed, useId } from 'vue'
import { Menu as Primitive } from '@destyler-kit/vue'
import { allowMenuTab, emitMenuSelection, matchMenuClick, menuPosition, prepareMenu, preserveMenuOutsideFocus } from './model'
import type { MenuProps } from './types'

const props = defineProps<Omit<MenuProps, 'onSelect' | 'onOpenChange'>>()
const emit = defineEmits<{ select: [value: string]; openChange: [open: boolean] }>()
const id = useId()
const entries = computed(() => prepareMenu(props.trigger, props.items, id))
</script>

<template>
  <Primitive.Root :positioning="menuPosition" close-on-select loop-focus
    @select="emitMenuSelection(entries, $event.value, value => emit('select', value))"
    @open-change="emit('openChange', $event.open)" @focus-outside="preserveMenuOutsideFocus">
    <Primitive.Context v-slot="api">
      <div :class="resolveSlotClass(props.slotProps, 'root', 'rd-component rd-menu')" v-bind="resolveRecipeApi('menu', props)" @click.capture="matchMenuClick($event, api)" @keydown.capture="allowMenuTab">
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
