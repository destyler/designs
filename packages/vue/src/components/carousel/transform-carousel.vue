<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch, watchEffect } from 'vue'
import { resolveRecipeApi, resolveSlotClass } from '../../styled-system/recipe-contract'
import { carouselPage, createCarouselNavigation, notifyCarouselPage, slideLabel, slideStyle, slideTrack } from './model'
import { canRotate, createCarouselRotation } from './rotation'
import type { CarouselItem, CarouselProps } from './types'

const props = defineProps<Omit<CarouselProps, 'onPageChange'> & { rootId: string }>()
const emit = defineEmits<{ pageChange: [page: number] }>()
defineSlots<{ slide?: (props: { item: CarouselItem; index: number }) => unknown }>()
const trackId = computed(() => props.rootId + '-slides')
const page = ref(0)
const count = computed(() => props.items.length)
const active = computed(() => carouselPage(page.value, count.value))
watch(count, () => { page.value = active.value })
const root = ref<HTMLElement>()
const announced = ref(0)
const armed = ref(false)
const rotation = createCarouselRotation(element => nav.advance(element), value => { armed.value = value })
let unmount: (() => void) | undefined
onMounted(() => { if (root.value) unmount = rotation.mount(root.value) })
onUnmounted(() => { nav.dispose(); unmount?.() })
watchEffect(() => rotation.update({ enabled: canRotate(props.autoplay, props.interval), count: count.value, interval: props.interval, pauseOnHover: props.pauseOnHover }))
const nav = createCarouselNavigation({
  page: () => active.value,
  count: () => count.value,
  loop: () => props.loop ?? false,
  throttleNavigation: () => props.throttleNavigation === true,
  resetRotation: rotation.reset,
  change: (next, automatic) => {
    notifyCarouselPage(next, count.value, props.rootId, index => emit('pageChange', index))
    page.value = next
    if (!automatic) announced.value = next
  },
})
const prev = (event: MouseEvent) => nav.prev({currentTarget: event.currentTarget as HTMLElement, defaultPrevented: event.defaultPrevented, detail: event.detail})
const next = (event: MouseEvent) => nav.next({currentTarget: event.currentTarget as HTMLElement, defaultPrevented: event.defaultPrevented, detail: event.detail})
const slide = (event: MouseEvent, index: number) => nav.slide({currentTarget: event.currentTarget as HTMLElement}, index)
const hover = (event: MouseEvent, index: number) => nav.hover({currentTarget: event.currentTarget as HTMLElement}, index)
const key = (event: KeyboardEvent) => nav.key(event, event.currentTarget as HTMLElement)
const pointerUp = (event: PointerEvent) => nav.pointerUp(event, event.currentTarget as HTMLElement)
</script>

<template>
<div ref="root" v-bind="resolveRecipeApi('carousel', props)" :class="resolveSlotClass(props.slotProps,'root','rd-component rd-carousel')"
  :id="rootId" data-scope="carousel" data-part="root" data-rd-motion="slide" role="region" aria-roledescription="carousel" :aria-label="label">
  <button v-if="canRotate(props.autoplay, props.interval) && count > 1" type="button" data-part="rotation-trigger" @click="rotation.toggle">{{ armed ? 'Pause slide rotation' : 'Start slide rotation' }}</button>
  <div role="group" aria-label="Slides" data-scope="carousel" data-part="item-group" :class="resolveSlotClass(props.slotProps,'itemGroup')" :id="trackId"
    tabindex="-1" aria-live="off" :style="slideTrack" @pointerdown="nav.pointerDown" @pointerup="pointerUp" @pointercancel="nav.pointerCancel">
    <div v-for="(item,index) in items" :key="item.id" :class="resolveSlotClass(props.slotProps,'item')" data-scope="carousel" data-part="item"
      :data-index="index" role="group" aria-roledescription="slide" :aria-label="slideLabel(item,index,count)" :aria-hidden="index !== active"
      :inert="index !== active" :style="slideStyle(index === active)">
      <slot name="slide" :item="item" :index="index">{{ item.content ?? item.label }}</slot>
    </div>
  </div>
  <template v-if="count > 1">
    <div :class="resolveSlotClass(props.slotProps,'control')" data-scope="carousel" data-part="control">
      <button :class="resolveSlotClass(props.slotProps,'prevTrigger')" data-scope="carousel" data-part="prev-trigger" type="button"
        :aria-controls="trackId" aria-label="Previous slide" :aria-disabled="!props.loop && active === 0" @click="prev">Previous</button>
      <div :class="resolveSlotClass(props.slotProps,'indicatorGroup')" data-scope="carousel" data-part="indicator-group"
        role="group" aria-label="Choose a slide" :data-rd-dots="props.dots === undefined ? undefined : String(props.dots)" @keydown="key">
        <button v-for="(item,index) in items" :key="item.id" :class="resolveSlotClass(props.slotProps,'indicator')" data-scope="carousel"
          data-part="indicator" :data-index="index" type="button" :aria-controls="trackId" :aria-label="'Go to slide ' + (index + 1)"
          :tabindex="active === index ? 0 : -1" :aria-current="active === index || undefined" @click="slide($event,index)" @mouseenter="props.indicatorTrigger === 'hover' && hover($event,index)">{{ index + 1 }}</button>
      </div>
      <button :class="resolveSlotClass(props.slotProps,'nextTrigger')" data-scope="carousel" data-part="next-trigger" type="button"
        :aria-controls="trackId" aria-label="Next slide" :aria-disabled="!props.loop && active === count - 1" @click="next">Next</button>
    </div>
    <p :class="resolveSlotClass(props.slotProps,'status','rd-carousel-status')" role="status">Slide {{ carouselPage(announced, count) + 1 }} of {{ count }}</p>
  </template>
</div>
</template>
