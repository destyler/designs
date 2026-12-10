import type {
  ReadySlotProps,
  ReadySize,
  TourSlot,
} from "../../styled-system/recipe-contract.js"
import type { ReadyRootOptions } from "../../hooks/dom-ref.js"

export type TourPlacement =
  | "top"
  | "top-start"
  | "top-end"
  | "bottom"
  | "bottom-start"
  | "bottom-end"
  | "left"
  | "left-start"
  | "left-end"
  | "right"
  | "right-start"
  | "right-end"
export type TourStep = {
  id: string
  title: string
  description: string
  /** An anchor in the tour's document; no anchor (or a missing one) means a centered step. */
  target?: string | (() => HTMLElement | null)
  /** Preferred placement for anchored steps. Defaults to bottom. */
  placement?: TourPlacement
}
export type TourOutcome = "finished" | "dismissed"
export type TourProps = ReadyRootOptions & {
  /** Visual size of the component. */
  size?: ReadySize
  slotProps?: ReadySlotProps<TourSlot>
  /** Visible name of the button that starts the tour. */
  label: string
  /** A nonempty, fixed sequence of centered or anchored text-only steps. Read at mount. */
  steps: readonly TourStep[]
  /** Reports the exit once. Only the final Finish action reports 'finished'. */
  onEnd?: (outcome: TourOutcome) => void
}
