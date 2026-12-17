<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { Pagination as UI } from '@destyler-kit/vue'
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { createJumpFocus, jumpLabel, paginationState } from './model'
import type { PaginationProps } from './types'

const props = defineProps<Omit<PaginationProps, 'onPageChange'>>()
const emit = defineEmits<{ 'update:page': [page: number]; pageChange: [page: number] }>()
const local = ref(props.defaultPage ?? 1)
const state = computed(() => paginationState(props, local.value))
const jumpFocus = createJumpFocus()
onBeforeUnmount(jumpFocus.cancel)
watch(state, ({ page, disabled }) => jumpFocus.commit(page, disabled), { flush: 'post' })
watch([() => props.page, () => state.value.page], ([page, resolved]) => {
  if (page === undefined && local.value !== resolved) local.value = resolved
}, { immediate: true })
function change({ page }: { page: number }, button?: HTMLButtonElement) {
  if (state.value.disabled || page === state.value.page) return
  if (button) jumpFocus.request(button, state.value.page, page)
  else jumpFocus.cancel()
  if (props.page === undefined) local.value = page
  emit('update:page', page)
  emit('pageChange', page)
}
function jump(event: MouseEvent, page: number) {
  change({ page }, event.currentTarget as HTMLButtonElement)
}
</script>

<template>
  <UI.Root
    :class="resolveSlotClass(props.slotProps, 'root', 'rd-component rd-pagination')" v-bind="resolveRecipeApi('pagination', props)"
    :count="state.count"
    :page-size="state.pageSize"
    :page="state.page"
    :translations="state.translations"
    @page-change="change"
  >
    <UI.PrevTrigger :disabled="state.prevDisabled" :class="resolveSlotClass(props.slotProps, 'prevTrigger')">{{ state.translations.prevTriggerLabel }}</UI.PrevTrigger>
    <UI.Context v-slot="{ pages }">
      <template v-for="(entry, index) in (state.entries ?? pages)" :key="entry.type === 'page' ? entry.value : entry.type === 'jump' ? entry.direction : `gap-${index}`">
        <UI.Item :class="resolveSlotClass(props.slotProps, 'item')" v-if="entry.type === 'page'" :disabled="state.disabled" v-bind="entry">{{ entry.value }}</UI.Item>
        <button v-else-if="entry.type === 'jump'" type="button" data-scope="pagination" data-part="ellipsis" :data-rd-jump="entry.direction"
          :class="resolveSlotClass(props.slotProps, 'ellipsis')" :disabled="state.disabled"
          :aria-label="jumpLabel(entry.direction, entry.value, state.page)" @click="jump($event, entry.value)">…</button>
        <UI.Ellipsis :class="resolveSlotClass(props.slotProps, 'ellipsis')" v-else :index="index" aria-hidden="true">…</UI.Ellipsis>
      </template>
    </UI.Context>
    <UI.NextTrigger :disabled="state.nextDisabled" :class="resolveSlotClass(props.slotProps, 'nextTrigger')">{{ state.translations.nextTriggerLabel }}</UI.NextTrigger>
  </UI.Root>
</template>
