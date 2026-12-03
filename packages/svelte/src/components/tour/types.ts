import type {
  ReadySlotProps,
  ReadySize,
  TourSlot,
} from "../../styled-system/recipe-contract.js"
import type { ReadyRootOptions } from "../../hooks/dom-ref.js"

export type TourStep = { id: string; title: string; description: string }
export type TourOutcome = "finished" | "dismissed"
export type TourProps = ReadyRootOptions & {
  /** Visual size of the component. */
  size?: ReadySize
  slotProps?: ReadySlotProps<TourSlot>
  /** Visible name of the button that starts the tour. */
  label: string
  /** A nonempty, fixed sequence of centered text-only steps. Read at mount. */
  steps: readonly TourStep[]
  /** Reports the exit once. Only the final Finish action reports 'finished'. */
  onEnd?: (outcome: TourOutcome) => void
}
