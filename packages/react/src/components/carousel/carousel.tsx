import { TransformCarousel } from "./transform-carousel"
import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { useId, type ReactNode } from "react"
import { Carousel as Primitive } from "@destyler-kit/react"
import {
  carouselPage,
  notifyCarouselPage,
  slideLabel,
  validateCarousel,
} from "./model"
import type { CarouselItem, CarouselProps } from "./types"

export function Carousel({
  label,
  items,
  dots,
  loop = false,
  motion = "scroll",
  autoplay,
  interval,
  pauseOnHover,
  indicatorTrigger,
  throttleNavigation,
  onPageChange,
  renderSlide,
  slotProps,
  size,
}: CarouselProps & {
  renderSlide?: (item: CarouselItem, index: number) => ReactNode
}) {
  const rootId = useId()
  validateCarousel(label, items)
  if (!items.length) return null
  if (motion === "slide")
    return (
      <TransformCarousel
        {...{
          label,
          items,
          dots,
          loop,
          autoplay,
          interval,
          pauseOnHover,
          indicatorTrigger,
          throttleNavigation,
          onPageChange,
          renderSlide,
          slotProps,
          size,
          rootId,
        }}
      />
    )
  return (
    <Primitive.Root
      {...resolveRecipeApi("carousel", { size })}
      className={resolveSlotClass(
        slotProps,
        "root",
        "rd-component rd-carousel",
      )}
      aria-label={label}
      ids={{ root: rootId }}
      slideCount={items.length}
      autoplay={false}
      loop={loop}
      slidesPerPage={1}
      onPageChange={({ page }) =>
        notifyCarouselPage(page, items.length, rootId, onPageChange)
      }
    >
      <Primitive.Context>
        {(api) => {
          const active = carouselPage(api.page, items.length)
          return (
            <>
              <Primitive.ItemGroup
                className={resolveSlotClass(slotProps, "itemGroup")}
                aria-live="off"
              >
                {items.map((item, index) => (
                  <Primitive.Item
                    className={resolveSlotClass(slotProps, "item")}
                    key={item.id}
                    index={index}
                    aria-label={slideLabel(item, index, items.length)}
                    inert={active !== index}
                    aria-hidden={active !== index}
                  >
                    {renderSlide
                      ? renderSlide(item, index)
                      : (item.content ?? item.label)}
                  </Primitive.Item>
                ))}
              </Primitive.ItemGroup>
              {items.length > 1 && (
                <>
                  <Primitive.Control
                    className={resolveSlotClass(slotProps, "control")}
                  >
                    <Primitive.PrevTrigger
                      className={resolveSlotClass(slotProps, "prevTrigger")}
                      disabled={false}
                      aria-disabled={!api.canScrollPrev}
                      onClick={(event) => {
                        if (!api.canScrollPrev) event.preventDefault()
                      }}
                    >
                      Previous
                    </Primitive.PrevTrigger>
                    <Primitive.IndicatorGroup
                      className={resolveSlotClass(slotProps, "indicatorGroup")}
                      role="group"
                      aria-label="Choose a slide"
                      data-rd-dots={
                        dots === undefined ? undefined : String(dots)
                      }
                    >
                      {items.map((item, index) => (
                        <Primitive.Indicator
                          className={resolveSlotClass(slotProps, "indicator")}
                          key={item.id}
                          index={index}
                          tabIndex={active === index ? 0 : -1}
                          aria-current={active === index || undefined}
                        >
                          {index + 1}
                        </Primitive.Indicator>
                      ))}
                    </Primitive.IndicatorGroup>
                    <Primitive.NextTrigger
                      className={resolveSlotClass(slotProps, "nextTrigger")}
                      disabled={false}
                      aria-disabled={!api.canScrollNext}
                      onClick={(event) => {
                        if (!api.canScrollNext) event.preventDefault()
                      }}
                    >
                      Next
                    </Primitive.NextTrigger>
                  </Primitive.Control>
                  <p
                    className={resolveSlotClass(
                      slotProps,
                      "status",
                      "rd-carousel-status",
                    )}
                    role="status"
                  >
                    Slide {active + 1} of {items.length}
                  </p>
                </>
              )}
            </>
          )
        }}
      </Primitive.Context>
    </Primitive.Root>
  )
}
