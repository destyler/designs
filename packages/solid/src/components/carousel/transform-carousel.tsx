import {
  createSignal,
  createMemo,
  createEffect,
  onCleanup,
  onMount,
  For,
  Show,
  type JSX,
} from "solid-js"
import {
  resolveRecipeApi,
  resolveSlotClass,
} from "../../styled-system/recipe-contract"
import {
  carouselPage,
  createCarouselNavigation,
  notifyCarouselPage,
  slideLabel,
} from "./model"
import { canRotate, createCarouselRotation } from "./rotation"
import type { CarouselItem, CarouselProps } from "./types"

export function TransformCarousel(
  props: CarouselProps & {
    rootId: string
    renderSlide?: (item: CarouselItem, index: number) => JSX.Element
  },
) {
  const [page, setPage] = createSignal(0)
  const count = () => props.items.length
  const active = createMemo(() => carouselPage(page(), count()))
  createEffect(() => {
    if (page() !== active()) setPage(active())
  })
  let root: HTMLDivElement | undefined
  const [announced, setAnnounced] = createSignal(0)
  const [armed, setArmed] = createSignal(false)
  const rotation = createCarouselRotation(
    (element) => nav.advance(element),
    setArmed,
  )
  onMount(() => {
    if (root) {
      const unmount = rotation.mount(root)
      onCleanup(() => {
        nav.dispose()
        unmount()
      })
    }
  })
  createEffect(() =>
    rotation.update({
      enabled: canRotate(props.autoplay, props.interval),
      count: count(),
      interval: props.interval,
      pauseOnHover: props.pauseOnHover,
    }),
  )
  const nav = createCarouselNavigation({
    page: active,
    count,
    loop: () => props.loop ?? false,
    throttleNavigation: () => props.throttleNavigation === true,
    resetRotation: rotation.reset,
    change: (next, automatic) => {
      notifyCarouselPage(next, count(), props.rootId, props.onPageChange)
      setPage(next)
      if (!automatic) setAnnounced(next)
    },
  })
  const trackId = props.rootId + "-slides"
  return (
    <div
      {...resolveRecipeApi("carousel", props)}
      class={resolveSlotClass(
        props.slotProps,
        "root",
        "rd-component rd-carousel",
      )}
      ref={(node) => {
        root = node
      }}
      id={props.rootId}
      data-scope="carousel"
      data-part="root"
      data-rd-motion="slide"
      role="region"
      aria-roledescription="carousel"
      aria-label={props.label}
    >
      <Show when={canRotate(props.autoplay, props.interval) && count() > 1}>
        <button
          type="button"
          data-part="rotation-trigger"
          onClick={rotation.toggle}
        >
          {armed() ? "Pause slide rotation" : "Start slide rotation"}
        </button>
      </Show>
      <div
        data-scope="carousel"
        data-part="item-group"
        role="group"
        aria-label="Slides"
        class={resolveSlotClass(props.slotProps, "itemGroup")}
        id={trackId}
        tabindex={-1}
        aria-live="off"
        style={{ display: "grid", overflow: "hidden", "touch-action": "pan-y" }}
        onPointerDown={(event) => nav.pointerDown(event)}
        onPointerUp={(event) => nav.pointerUp(event, event.currentTarget)}
        onPointerCancel={nav.pointerCancel}
      >
        <For each={props.items}>
          {(item, index) => (
            <div
              class={resolveSlotClass(props.slotProps, "item")}
              data-scope="carousel"
              data-part="item"
              data-index={index()}
              role="group"
              aria-roledescription="slide"
              aria-label={slideLabel(item, index(), count())}
              aria-hidden={index() !== active()}
              inert={index() !== active()}
              style={{
                "grid-area": "1 / 1",
                visibility: index() === active() ? "visible" : "hidden",
              }}
            >
              {props.renderSlide
                ? props.renderSlide(item, index())
                : (item.content ?? item.label)}
            </div>
          )}
        </For>
      </div>
      <Show when={count() > 1}>
        <div
          class={resolveSlotClass(props.slotProps, "control")}
          data-scope="carousel"
          data-part="control"
        >
          <button
            class={resolveSlotClass(props.slotProps, "prevTrigger")}
            data-scope="carousel"
            data-part="prev-trigger"
            type="button"
            aria-controls={trackId}
            aria-label="Previous slide"
            aria-disabled={!props.loop && active() === 0}
            onClick={nav.prev}
          >
            Previous
          </button>
          <div
            class={resolveSlotClass(props.slotProps, "indicatorGroup")}
            data-scope="carousel"
            data-part="indicator-group"
            role="group"
            aria-label="Choose a slide"
            data-rd-dots={
              props.dots === undefined ? undefined : String(props.dots)
            }
            onKeyDown={(event) => nav.key(event, event.currentTarget)}
          >
            <For each={props.items}>
              {(_, index) => (
                <button
                  class={resolveSlotClass(props.slotProps, "indicator")}
                  data-scope="carousel"
                  data-part="indicator"
                  data-index={index()}
                  type="button"
                  aria-controls={trackId}
                  aria-label={`Go to slide ${index() + 1}`}
                  tabindex={active() === index() ? 0 : -1}
                  aria-current={active() === index() || undefined}
                  onClick={(event) => nav.slide(event, index())}
                  onMouseEnter={(event) => {
                    if (props.indicatorTrigger === "hover")
                      nav.hover(event, index())
                  }}
                >
                  {index() + 1}
                </button>
              )}
            </For>
          </div>
          <button
            class={resolveSlotClass(props.slotProps, "nextTrigger")}
            data-scope="carousel"
            data-part="next-trigger"
            type="button"
            aria-controls={trackId}
            aria-label="Next slide"
            aria-disabled={!props.loop && active() === count() - 1}
            onClick={nav.next}
          >
            Next
          </button>
        </div>
        <p
          class={resolveSlotClass(
            props.slotProps,
            "status",
            "rd-carousel-status",
          )}
          role="status"
        >
          Slide {carouselPage(announced(), count()) + 1} of {count()}
        </p>
      </Show>
    </div>
  )
}
