import type {
  ReadySlotProps,
  ReadySize,
  HoverCardSlot,
} from "../../styled-system/recipe-contract.js"

export type HoverCardProps = {
  /** Visual size of the component. */
  size?: ReadySize
  slotProps?: ReadySlotProps<HoverCardSlot>
  /** Visible native link label. */
  label: string
  /** Native destination: a relative URL, fragment, HTTP(S), mailto or tel. */
  href: string
  /** Optional heading for the supplemental preview. */
  title?: string
  /** Supplemental text only. Keep essential information at the destination. */
  description: string
}
