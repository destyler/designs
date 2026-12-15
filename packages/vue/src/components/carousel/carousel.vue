<script setup lang="ts">
import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { computed, useId } from 'vue'
import TransformCarousel from './transform-carousel.vue'
import { Carousel as Primitive } from '@destyler-kit/vue'
import { carouselPage, notifyCarouselPage, slideLabel, validateCarousel } from './model'
import type { CarouselItem, CarouselProps } from './types'

const props = defineProps<Omit<CarouselProps, 'onPageChange'>>()
const emit = defineEmits<{ pageChange: [page: number] }>()
defineSlots<{ slide?: (props: { item: CarouselItem; index: number }) => unknown }>()
const rootId = useId()
const slides = computed(() => validateCarousel(props.label, props.items))
function change({ page }: { page: number }) {
  notifyCarouselPage(page, slides.value.length, rootId, next => emit('pageChange', next))
}
</script>

<template>
  <TransformCarousel v-if="slides.length && props.motion === 'slide'" v-bind="props" :root-id="rootId" @page-change="page => emit('pageChange', page)">
    <template #slide="{item,index}"><slot name="slide" :item="item" :index="index">{{ item.content ?? item.label }}</slot></template>
  </TransformCarousel>
  <Primitive.Root v-bind="resolveRecipeApi('carousel', props)" v-else-if="slides.length" :class="resolveSlotClass(props.slotProps, 'root', 'rd-component rd-carousel')" :aria-label="label" :ids="{ root: rootId }" :slide-count="slides.length"
    :autoplay="false" :loop="props.loop ?? false" :slides-per-page="1" @page-change="change">
    <Primitive.Context v-slot="{ page, canScrollPrev, canScrollNext }">
      <Primitive.ItemGroup :class="resolveSlotClass(props.slotProps, 'itemGroup')" aria-live="off">
        <Primitive.Item :class="resolveSlotClass(props.slotProps, 'item')" v-for="(item, index) in slides" :key="item.id" :index="index" :aria-label="slideLabel(item, index, slides.length)"
          :inert="carouselPage(page, slides.length) !== index" :aria-hidden="carouselPage(page, slides.length) !== index">
          <slot name="slide" :item="item" :index="index">{{ item.content ?? item.label }}</slot>
        </Primitive.Item>
      </Primitive.ItemGroup>
      <template v-if="slides.length > 1">
        <Primitive.Control :class="resolveSlotClass(props.slotProps, 'control')">
          <Primitive.PrevTrigger :class="resolveSlotClass(props.slotProps, 'prevTrigger')" :disabled="false" :aria-disabled="!canScrollPrev"
            @click="!canScrollPrev && $event.preventDefault()">Previous</Primitive.PrevTrigger>
          <Primitive.IndicatorGroup :class="resolveSlotClass(props.slotProps, 'indicatorGroup')" role="group" aria-label="Choose a slide" :data-rd-dots="props.dots === undefined ? undefined : String(props.dots)">
            <Primitive.Indicator :class="resolveSlotClass(props.slotProps, 'indicator')" v-for="(item, index) in slides" :key="item.id" :index="index"
              :tabindex="carouselPage(page, slides.length) === index ? 0 : -1"
              :aria-current="carouselPage(page, slides.length) === index || undefined">{{ index + 1 }}</Primitive.Indicator>
          </Primitive.IndicatorGroup>
          <Primitive.NextTrigger :class="resolveSlotClass(props.slotProps, 'nextTrigger')" :disabled="false" :aria-disabled="!canScrollNext"
            @click="!canScrollNext && $event.preventDefault()">Next</Primitive.NextTrigger>
        </Primitive.Control>
        <p :class="resolveSlotClass(props.slotProps, 'status', 'rd-carousel-status')" role="status">Slide {{ carouselPage(page, slides.length) + 1 }} of {{ slides.length }}</p>
      </template>
    </Primitive.Context>
  </Primitive.Root>
</template>
