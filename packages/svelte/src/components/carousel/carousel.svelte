<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import TransformCarousel from './transform-carousel.svelte'
  import type { Snippet } from 'svelte'
  import { Carousel as Primitive } from '@destyler-kit/svelte/carousel'
  import { carouselPage, notifyCarouselPage, slideLabel, validateCarousel } from './model.js'
import type { CarouselItem, CarouselProps } from './types.js'

  let { label, items, dots, loop = false, motion = "scroll", autoplay, interval, pauseOnHover, indicatorTrigger, throttleNavigation, onPageChange, slide, slotProps, size }: CarouselProps & { slide?: Snippet<[CarouselItem, number]> } = $props()
  const rootId = $props.id()
  const slides = $derived(validateCarousel(label, items))
</script>

{#if slides.length && motion === "slide"}
  <TransformCarousel {label} items={slides} {dots} {loop} {autoplay} {interval} {pauseOnHover} {indicatorTrigger} {throttleNavigation} {onPageChange} {slide} {slotProps} {size} {rootId} />
{:else if slides.length}
  <Primitive.Root {...resolveRecipeApi("carousel", { size })} class={resolveSlotClass(slotProps, 'root', 'rd-component rd-carousel')} aria-label={label} ids={{ root: rootId }} slideCount={slides.length}
    autoplay={false} {loop} slidesPerPage={1}
    onPageChange={({ page }) => notifyCarouselPage(page, slides.length, rootId, onPageChange)}>
    <Primitive.Context>
      {#snippet render(api)}
        {@const active = carouselPage(api().page, slides.length)}
        <Primitive.ItemGroup class={resolveSlotClass(slotProps, 'itemGroup')} aria-live="off">
          {#each slides as item, index (item.id)}
            <Primitive.Item class={resolveSlotClass(slotProps, 'item')} {index} aria-label={slideLabel(item, index, slides.length)}
              inert={active !== index} aria-hidden={active !== index}>
              {#if slide}{@render slide(item, index)}{:else}{item.content ?? item.label}{/if}
            </Primitive.Item>
          {/each}
        </Primitive.ItemGroup>
        {#if slides.length > 1}
          <Primitive.Control class={resolveSlotClass(slotProps, 'control')}>
            <Primitive.PrevTrigger class={resolveSlotClass(slotProps, 'prevTrigger')} disabled={false} aria-disabled={!api().canScrollPrev}
              onclick={event => { if (!api().canScrollPrev) event.preventDefault() }}>Previous</Primitive.PrevTrigger>
            <Primitive.IndicatorGroup class={resolveSlotClass(slotProps, 'indicatorGroup')} role="group" aria-label="Choose a slide" data-rd-dots={dots === undefined ? undefined : String(dots)}>
              {#each slides as item, index (item.id)}
                <Primitive.Indicator class={resolveSlotClass(slotProps, 'indicator')} {index} tabindex={active === index ? 0 : -1}
                  aria-current={active === index || undefined}>{index + 1}</Primitive.Indicator>
              {/each}
            </Primitive.IndicatorGroup>
            <Primitive.NextTrigger class={resolveSlotClass(slotProps, 'nextTrigger')} disabled={false} aria-disabled={!api().canScrollNext}
              onclick={event => { if (!api().canScrollNext) event.preventDefault() }}>Next</Primitive.NextTrigger>
          </Primitive.Control>
          <p class={resolveSlotClass(slotProps, 'status', 'rd-carousel-status')} role="status">Slide {active + 1} of {slides.length}</p>
        {/if}
      {/snippet}
    </Primitive.Context>
  </Primitive.Root>
{/if}
