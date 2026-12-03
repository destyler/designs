<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref'
import { computed, ref, watch } from 'vue'
import { Breadcrumbs as Primitive } from '@destyler-kit/vue'
import { prepareBreadcrumbs } from './model'
import type { BreadcrumbsItem, BreadcrumbsProps } from './types'

const props = withDefaults(defineProps<BreadcrumbsProps>(), { label: 'Breadcrumb', separator: '/' })
const emit = defineEmits<{ navigate: [event: MouseEvent, item: BreadcrumbsItem] }>()
const trail = computed(() => prepareBreadcrumbs(props.items))
const element = ref<HTMLDivElement>()
const readyRoot = computed(() => resolveRootApi(props.rootProps))
watch([() => props.rootRef, element], ([callback, node], _, onCleanup) => { const cleanup = attachRootRef(callback, node); if (cleanup) onCleanup(cleanup) }, { flush: 'post' })
</script>

<template>
  <div ref="element" :class="readyRoot.className" v-bind="{ ...readyRoot.attributes, ...resolveRecipeApi('breadcrumbs', props) }">
    <Primitive.Root :class="resolveSlotClass(props.slotProps, 'root')" :items="trail" :aria-label="label">
      <Primitive.List :class="resolveSlotClass(props.slotProps, 'list')">
        <Primitive.Item :class="resolveSlotClass(props.slotProps, 'item')" v-for="(item, index) in trail" :key="item.id" :item="item" :aria-label="undefined">
          <Primitive.Separator :class="resolveSlotClass(props.slotProps, 'separator')" v-if="index > 0">{{ separator }}</Primitive.Separator>
          <Primitive.Link :class="resolveSlotClass(props.slotProps, 'link')" :item="item" @click="item.href && emit('navigate', $event, item.source)">
            {{ item.label }}
          </Primitive.Link>
        </Primitive.Item>
      </Primitive.List>
    </Primitive.Root>
  </div>
</template>
