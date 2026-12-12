import type {
  ReadyRecipeOptions,
  ReadySlotProps,
  CarouselSlot,
} from "../../styled-system/recipe-contract.js"

export interface CarouselItem {
  /** Stable unique key across renders. */
  id: string
  /** Accessible name of this slide. */
  label: string
  /** Plain-text rendering when no framework-specific slide renderer is supplied. */
  content?: string
}
export interface CarouselProps extends ReadyRecipeOptions {
  slotProps?: ReadySlotProps<CarouselSlot>
  label: string
  items: readonly CarouselItem[]
  /** Enable visual pagination dots in the preset. Defaults to the preset's normal indicators. */
  dots?: boolean
  /** Let previous/next wrap between the first and last slide. Off by default. */
  loop?: boolean
  /** Native snap scrolling by default; slide mode uses a 400ms transform and respects reduced motion. */
  motion?: "scroll" | "slide"
  /** Called with the zero-based page after successful navigation. */
  onPageChange?: (page: number) => void
}
