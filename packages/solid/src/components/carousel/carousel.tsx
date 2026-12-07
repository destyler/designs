import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { createMemo, createUniqueId, For, Show, type JSX } from "solid-js"
import { Carousel as Primitive } from "@destyler-kit/solid/carousel"
import {
  carouselPage,
  notifyCarouselPage,
  slideLabel,
  validateCarousel,
} from "./model"
import type { CarouselItem, CarouselProps } from "./types"

export function Carousel(
  props: CarouselProps & {
    renderSlide?: (item: CarouselItem, index: number) => JSX.Element
  },
) {
  const rootId = createUniqueId()
  const items = createMemo(() => validateCarousel(props.label, props.items))
  return (
    <Show when={items().length > 0}>
      <Primitive.Root
        {...resolveRecipeApi("carousel", props)}
        class={resolveSlotClass(
          props.slotProps,
          "root",
          "rd-component rd-carousel",
        )}
        aria-label={props.label}
        ids={{ root: rootId }}
        slideCount={items().length}
        autoplay={false}
        loop={false}
        slidesPerPage={1}
        onPageChange={({ page }) =>
          notifyCarouselPage(page, items().length, rootId, props.onPageChange)
        }
      >
        <Primitive.Context>
          {(api) => {
            const active = createMemo(() =>
              carouselPage(api().page, items().length),
            )
            return (
              <>
                <Primitive.ItemGroup
                  class={resolveSlotClass(props.slotProps, "itemGroup")}
                  aria-live="off"
                >
                  <For each={items()}>
                    {(item, index) => (
                      <Primitive.Item
                        class={resolveSlotClass(props.slotProps, "item")}
                        index={index()}
                        aria-label={slideLabel(item, index(), items().length)}
                        inert={active() !== index()}
                        aria-hidden={active() !== index()}
                      >
                        {props.renderSlide
                          ? props.renderSlide(item, index())
                          : (item.content ?? item.label)}
                      </Primitive.Item>
                    )}
                  </For>
                </Primitive.ItemGroup>
                <Show when={items().length > 1}>
                  <Primitive.Control
                    class={resolveSlotClass(props.slotProps, "control")}
                  >
                    <Primitive.PrevTrigger
                      class={resolveSlotClass(props.slotProps, "prevTrigger")}
                      disabled={false}
                      aria-disabled={!api().canScrollPrev}
                      onClick={(event) => {
                        if (!api().canScrollPrev) event.preventDefault()
                      }}
                    >
                      Previous
                    </Primitive.PrevTrigger>
                    <Primitive.IndicatorGroup
                      class={resolveSlotClass(
                        props.slotProps,
                        "indicatorGroup",
                      )}
                      role="group"
                      aria-label="Choose a slide"
                      data-rd-dots={props.dots === undefined ? undefined : String(props.dots)}
                    >
                      <For each={items()}>
                        {(_, index) => (
                          <Primitive.Indicator
                            class={resolveSlotClass(
                              props.slotProps,
                              "indicator",
                            )}
                            index={index()}
                            tabIndex={active() === index() ? 0 : -1}
                            aria-current={active() === index() || undefined}
                          >
                            {index() + 1}
                          </Primitive.Indicator>
                        )}
                      </For>
                    </Primitive.IndicatorGroup>
                    <Primitive.NextTrigger
                      class={resolveSlotClass(props.slotProps, "nextTrigger")}
                      disabled={false}
                      aria-disabled={!api().canScrollNext}
                      onClick={(event) => {
                        if (!api().canScrollNext) event.preventDefault()
                      }}
                    >
                      Next
                    </Primitive.NextTrigger>
                  </Primitive.Control>
                  <p
                    class={resolveSlotClass(
                      props.slotProps,
                      "status",
                      "rd-carousel-status",
                    )}
                    role="status"
                  >
                    Slide {active() + 1} of {items().length}
                  </p>
                </Show>
              </>
            )
          }}
        </Primitive.Context>
      </Primitive.Root>
    </Show>
  )
}
