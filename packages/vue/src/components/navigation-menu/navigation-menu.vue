<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { computed, shallowRef, watch, onBeforeUnmount } from 'vue'
import { NavigationMenu as Primitive } from '@destyler-kit/vue'
import { createNavigationHoverIntent, initialNavigationActive, navigationActiveTracking, navigationLinkCurrent, navigationEscape, navigationFocusOut, navigationLinkClick, navigationLinkKeys, navigationTriggerDirection, prepareNavigationMenu } from './model'
import NavigationContent from './content.vue'
import type { NavigationMenuProps, NavigationMenuLink } from './types'

const props = defineProps<Omit<NavigationMenuProps, 'onValueChange' | 'onActiveChange'>>()
const emit = defineEmits<{ valueChange: [value: string | null]; activeChange: [id: string]; 'update:activeId': [id: string] }>()
const entries = computed(() => prepareNavigationMenu(props.label, props.items))
const tracking = computed(() => navigationActiveTracking(entries.value, props.activeId, props.defaultActiveId))
const localActive = shallowRef(initialNavigationActive(entries.value, props.defaultActiveId))
const current = computed(() => props.activeId !== undefined ? props.activeId : localActive.value)
const intent = createNavigationHoverIntent()
watch(() => props.triggerMode, mode => intent.mode(mode), { immediate: true })
onBeforeUnmount(intent.dispose)
function select(link: NavigationMenuLink) {
  if (tracking.value && props.activeId === undefined) localActive.value = link.id
  emit('update:activeId', link.id)
  emit('activeChange', link.id)
}
</script>

<template>
  <Primitive.Root :class="resolveSlotClass(props.slotProps, 'root', 'rd-component rd-navigation-menu')" v-bind="resolveRecipeApi('navigation-menu', props)" :aria-label="label" disable-hover-trigger disable-pointer-leave-close
    @value-change="intent.changed(); emit('valueChange', $event.value)">
    <Primitive.Context v-slot="api">
      <Primitive.List :class="resolveSlotClass(props.slotProps, 'list')" role="list" @pointerover="intent.over($event, api)" @pointerout="intent.out($event, api)" @pointerdown.capture="intent.pointerDown" @click.capture="intent.click"
        @keydown.capture="intent.keyboard(); navigationTriggerDirection($event, api)" @keydown="navigationEscape($event, api)" @focusout="navigationFocusOut($event, api)">
        <Primitive.Item :class="resolveSlotClass(props.slotProps, 'item')" v-for="item in entries" :key="item.id" :value="item.id" role="listitem">
          <a :class="resolveSlotClass(props.slotProps, 'link')" v-if="'href' in item" :href="item.href" :aria-current="navigationLinkCurrent(item, tracking, current)"
            @click="navigationLinkClick($event, api, () => select(item))" @keydown="navigationLinkKeys">{{ item.label }}</a>
          <template v-else>
            <Primitive.Trigger :class="resolveSlotClass(props.slotProps, 'trigger')" :value="item.id" :disabled="item.disabled">
              {{ item.label }}<span aria-hidden="true">⌄</span>
            </Primitive.Trigger>
            <NavigationContent :class="resolveSlotClass(props.slotProps, 'content')" :value="item.id">
              <ul :class="resolveSlotClass(props.slotProps, 'panelLinks', 'rd-navigation-menu-panel-links')" role="list">
                <li v-for="link in item.links" :key="link.id">
                  <a :class="resolveSlotClass(props.slotProps, 'link')" :href="link.href" :aria-current="navigationLinkCurrent(link, tracking, current)"
                    @click="navigationLinkClick($event, api, () => select(link))" @keydown="navigationLinkKeys">{{ link.label }}</a>
                </li>
              </ul>
            </NavigationContent>
          </template>
        </Primitive.Item>
      </Primitive.List>
    </Primitive.Context>
  </Primitive.Root>
</template>
