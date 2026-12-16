<script lang="ts">
  import type { Snippet } from 'svelte'
  import { resolveRecipeApi, resolveSlotClass } from '../../styled-system/recipe-contract.js'
  import { carouselPage, createCarouselNavigation, notifyCarouselPage, slideLabel } from './model.js'
  import { canRotate, createCarouselRotation } from './rotation.js'
  import type { CarouselItem, CarouselProps } from './types.js'
  let { label, items, dots, loop, autoplay, interval, pauseOnHover, indicatorTrigger, throttleNavigation, onPageChange, slide, slotProps, size, rootId }: CarouselProps & {
    rootId: string, slide?: Snippet<[CarouselItem, number]>,
  } = $props()
  const trackId = $derived(rootId + '-slides')
  let page = $state(0)
  const count = $derived(items.length)
  const active = $derived(carouselPage(page,count))
  $effect.pre(() => { if (page !== active) page = active })
  let root = $state<HTMLElement>()
  let announced = $state(0)
  let armed = $state(false)
  const rotation = createCarouselRotation(element => nav.advance(element), value => { armed = value })
  $effect(() => { if (root) { const unmount = rotation.mount(root); return () => { nav.dispose(); unmount() } } })
  $effect(() => rotation.update({ enabled: canRotate(autoplay, interval), count, interval, pauseOnHover }))
  const nav = createCarouselNavigation({
    page: () => active,
    count: () => count,
    loop: () => loop ?? false,
    throttleNavigation: () => throttleNavigation === true,
    resetRotation: rotation.reset,
    change: (next, automatic) => {
      notifyCarouselPage(next,count,rootId,onPageChange)
      page = next
      if (!automatic) announced = next
    },
  })
</script>

<div bind:this={root} {...resolveRecipeApi('carousel',{ size })} class={resolveSlotClass(slotProps,'root','rd-component rd-carousel')}
  id={rootId} data-scope="carousel" data-part="root" data-rd-motion="slide" role="region" aria-roledescription="carousel" aria-label={label}>
  {#if canRotate(autoplay, interval) && count > 1}
    <button type="button" data-part="rotation-trigger" onclick={rotation.toggle}>{armed ? 'Pause slide rotation' : 'Start slide rotation'}</button>
  {/if}
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions (touch swipe supplements the native navigation buttons) -->
  <div role="group" aria-label="Slides" data-scope="carousel" data-part="item-group" class={resolveSlotClass(slotProps,'itemGroup')} id={trackId}
    tabindex="-1" aria-live="off" style="display:grid;overflow:hidden;touch-action:pan-y"
    onpointerdown={nav.pointerDown} onpointerup={event => nav.pointerUp(event,event.currentTarget)} onpointercancel={nav.pointerCancel}>
    {#each items as item,index (item.id)}
      <div class={resolveSlotClass(slotProps,'item')} data-scope="carousel" data-part="item" data-index={index}
        role="group" aria-roledescription="slide" aria-label={slideLabel(item,index,count)} aria-hidden={index !== active}
        inert={index !== active} style:grid-area="1 / 1" style:visibility={index === active ? 'visible' : 'hidden'}>
        {#if slide}{@render slide(item,index)}{:else}{item.content ?? item.label}{/if}
      </div>
    {/each}
  </div>
  {#if count > 1}
    <div class={resolveSlotClass(slotProps,'control')} data-scope="carousel" data-part="control">
      <button class={resolveSlotClass(slotProps,'prevTrigger')} data-scope="carousel" data-part="prev-trigger" type="button"
        aria-controls={trackId} aria-label="Previous slide" aria-disabled={!loop && active === 0} onclick={nav.prev}>Previous</button>
      <div class={resolveSlotClass(slotProps,'indicatorGroup')} data-scope="carousel" data-part="indicator-group" role="group"
        aria-label="Choose a slide" data-rd-dots={dots === undefined ? undefined : String(dots)}>
        {#each items as item,index (item.id)}
          <button class={resolveSlotClass(slotProps,'indicator')} data-scope="carousel" data-part="indicator" data-index={index}
            type="button" aria-controls={trackId} aria-label={`Go to slide ${index + 1}`} tabindex={active === index ? 0 : -1}
            aria-current={active === index || undefined} onkeydown={event => { const group = event.currentTarget.parentElement; if (group) nav.key(event,group) }} onclick={event => nav.slide(event,index)} onmouseenter={event => { if (indicatorTrigger === "hover") nav.hover(event,index) }}>{index + 1}</button>
        {/each}
      </div>
      <button class={resolveSlotClass(slotProps,'nextTrigger')} data-scope="carousel" data-part="next-trigger" type="button"
        aria-controls={trackId} aria-label="Next slide" aria-disabled={!loop && active === count - 1} onclick={nav.next}>Next</button>
    </div>
    <p class={resolveSlotClass(slotProps,'status','rd-carousel-status')} role="status">Slide {carouselPage(announced, count) + 1} of {count}</p>
  {/if}
</div>
