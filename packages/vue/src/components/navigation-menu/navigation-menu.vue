<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { computed } from 'vue'
import { NavigationMenu as Primitive } from '@destyler-kit/vue'
import { navigationEscape, navigationFocusOut, navigationLinkClick, navigationLinkKeys, navigationTriggerDirection, prepareNavigationMenu } from './model'
import NavigationContent from './content.vue'
import type { NavigationMenuProps } from './types'

const props = defineProps<Omit<NavigationMenuProps, 'onValueChange'>>()
const emit = defineEmits<{ valueChange: [value: string | null] }>()
const entries = computed(() => prepareNavigationMenu(props.label, props.items))
</script>

<template>
  <Primitive.Root :class="resolveSlotClass(props.slotProps, 'root', 'rd-component rd-navigation-menu')" v-bind="resolveRecipeApi('navigation-menu', props)" :aria-label="label" disable-hover-trigger disable-pointer-leave-close
    @value-change="emit('valueChange', $event.value)">
    <Primitive.Context v-slot="api">
      <Primitive.List :class="resolveSlotClass(props.slotProps, 'list')" role="list" @keydown.capture="navigationTriggerDirection($event, api)" @keydown="navigationEscape($event, api)" @focusout="navigationFocusOut($event, api)">
        <Primitive.Item :class="resolveSlotClass(props.slotProps, 'item')" v-for="item in entries" :key="item.id" :value="item.id" role="listitem">
          <a :class="resolveSlotClass(props.slotProps, 'link')" v-if="'href' in item" :href="item.href" :aria-current="item.current ? 'page' : undefined"
            @click="navigationLinkClick($event, api)" @keydown="navigationLinkKeys">{{ item.label }}</a>
          <template v-else>
            <Primitive.Trigger :class="resolveSlotClass(props.slotProps, 'trigger')" :value="item.id" :disabled="item.disabled">
              {{ item.label }}<span aria-hidden="true">⌄</span>
            </Primitive.Trigger>
            <NavigationContent :class="resolveSlotClass(props.slotProps, 'content')" :value="item.id">
              <ul :class="resolveSlotClass(props.slotProps, 'panelLinks', 'rd-navigation-menu-panel-links')" role="list">
                <li v-for="link in item.links" :key="link.id">
                  <a :class="resolveSlotClass(props.slotProps, 'link')" :href="link.href" :aria-current="link.current ? 'page' : undefined"
                    @click="navigationLinkClick($event, api)" @keydown="navigationLinkKeys">{{ link.label }}</a>
                </li>
              </ul>
            </NavigationContent>
          </template>
        </Primitive.Item>
      </Primitive.List>
    </Primitive.Context>
  </Primitive.Root>
</template>
