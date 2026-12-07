import { applyNovaAction } from "../../shared/action.js"
import { type NovaPatch } from "../../shared/nova.js"

export function applyTimerNova({ set, sized }: NovaPatch) {
  applyNovaAction({ set, sized }, "actionTrigger", "solid")
  applyNovaAction({ set, sized }, "resetTrigger", "outline")
}
