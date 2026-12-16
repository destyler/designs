import { useEffect, useRef, useState, type ReactNode } from "react"
import {
  resolveRecipeApi,
  resolveSlotClass,
} from "../../styled-system/recipe-contract"
import {
  carouselPage,
  createCarouselNavigation,
  notifyCarouselPage,
  slideLabel,
  slideStyle,
  slideTrack,
} from "./model"
import { canRotate, createCarouselRotation } from "./rotation"
import type { CarouselItem, CarouselProps } from "./types"

export function TransformCarousel(
  props: CarouselProps & {
    rootId: string
    renderSlide?: (item: CarouselItem, index: number) => ReactNode
  },
) {
  const [page, setPage] = useState(0)
  const count = props.items.length
  const active = carouselPage(page, count)
  if (page !== active) setPage(active)
  // Pointer gestures must survive renders; read the most recent committed controls.
  const current = useRef({ props, active })
  current.current = { props, active }
  const root = useRef<HTMLDivElement>(null)
  const [announced, setAnnounced] = useState(0)
  const [armed, setArmed] = useState(false)
  const [{ nav, rotation }] = useState(() => {
    const rotation = createCarouselRotation(
      (element) => nav.advance(element),
      setArmed,
    )
    const nav = createCarouselNavigation({
      page: () => current.current.active,
      count: () => current.current.props.items.length,
      loop: () => current.current.props.loop ?? false,
      throttleNavigation: () =>
        current.current.props.throttleNavigation === true,
      resetRotation: rotation.reset,
      change: (next, automatic) => {
        const { props, active } = current.current
        if (next === active) return
        current.current.active = next
        setPage(next)
        if (!automatic) setAnnounced(next)
        notifyCarouselPage(
          next,
          props.items.length,
          props.rootId,
          props.onPageChange,
        )
      },
    })
    return { nav, rotation }
  })
  useEffect(() => {
    if (!root.current) return
    const unmount = rotation.mount(root.current)
    return () => {
      nav.dispose()
      unmount()
    }
  }, [nav, rotation])
  useEffect(() => {
    rotation.update({
      enabled: canRotate(props.autoplay, props.interval),
      count,
      interval: props.interval,
      pauseOnHover: props.pauseOnHover,
    })
  }, [rotation, props.autoplay, count, props.interval, props.pauseOnHover])
  const trackId = props.rootId + "-slides"
  return (
    <div
      {...resolveRecipeApi("carousel", props)}
      className={resolveSlotClass(
        props.slotProps,
        "root",
        "rd-component rd-carousel",
      )}
      ref={root}
      id={props.rootId}
      data-scope="carousel"
      data-part="root"
      data-rd-motion="slide"
      role="region"
      aria-roledescription="carousel"
      aria-label={props.label}
    >
      {canRotate(props.autoplay, props.interval) && count > 1 && (
        <button
          type="button"
          data-part="rotation-trigger"
          onClick={rotation.toggle}
        >
          {armed ? "Pause slide rotation" : "Start slide rotation"}
        </button>
      )}
      <div
        data-scope="carousel"
        data-part="item-group"
        role="group"
        aria-label="Slides"
        className={resolveSlotClass(props.slotProps, "itemGroup")}
        id={trackId}
        tabIndex={-1}
        aria-live="off"
        style={slideTrack}
        onPointerDown={(event) => nav.pointerDown(event.nativeEvent)}
        onPointerUp={(event) =>
          nav.pointerUp(event.nativeEvent, event.currentTarget)
        }
        onPointerCancel={nav.pointerCancel}
      >
        {props.items.map((item, index) => (
          <div
            key={item.id}
            className={resolveSlotClass(props.slotProps, "item")}
            data-scope="carousel"
            data-part="item"
            data-index={index}
            role="group"
            aria-roledescription="slide"
            aria-label={slideLabel(item, index, count)}
            aria-hidden={index !== active}
            inert={index !== active}
            style={slideStyle(index === active)}
          >
            {props.renderSlide
              ? props.renderSlide(item, index)
              : (item.content ?? item.label)}
          </div>
        ))}
      </div>
      {count > 1 && (
        <>
          <div
            className={resolveSlotClass(props.slotProps, "control")}
            data-scope="carousel"
            data-part="control"
          >
            <button
              className={resolveSlotClass(props.slotProps, "prevTrigger")}
              data-scope="carousel"
              data-part="prev-trigger"
              type="button"
              aria-controls={trackId}
              aria-label="Previous slide"
              aria-disabled={!props.loop && active === 0}
              onClick={nav.prev}
            >
              Previous
            </button>
            <div
              className={resolveSlotClass(props.slotProps, "indicatorGroup")}
              data-scope="carousel"
              data-part="indicator-group"
              role="group"
              aria-label="Choose a slide"
              data-rd-dots={
                props.dots === undefined ? undefined : String(props.dots)
              }
              onKeyDown={(event) =>
                nav.key(event.nativeEvent, event.currentTarget)
              }
            >
              {props.items.map((item, index) => (
                <button
                  key={item.id}
                  className={resolveSlotClass(props.slotProps, "indicator")}
                  data-scope="carousel"
                  data-part="indicator"
                  data-index={index}
                  type="button"
                  aria-controls={trackId}
                  aria-label={`Go to slide ${index + 1}`}
                  tabIndex={active === index ? 0 : -1}
                  aria-current={active === index || undefined}
                  onClick={(event) => nav.slide(event, index)}
                  onMouseEnter={
                    props.indicatorTrigger === "hover"
                      ? (event) => nav.hover(event, index)
                      : undefined
                  }
                >
                  {index + 1}
                </button>
              ))}
            </div>
            <button
              className={resolveSlotClass(props.slotProps, "nextTrigger")}
              data-scope="carousel"
              data-part="next-trigger"
              type="button"
              aria-controls={trackId}
              aria-label="Next slide"
              aria-disabled={!props.loop && active === count - 1}
              onClick={nav.next}
            >
              Next
            </button>
          </div>
          <p
            className={resolveSlotClass(
              props.slotProps,
              "status",
              "rd-carousel-status",
            )}
            role="status"
          >
            Slide {carouselPage(announced, count) + 1} of {count}
          </p>
        </>
      )}
    </div>
  )
}
