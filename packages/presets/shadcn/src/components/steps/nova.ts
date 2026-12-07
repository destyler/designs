import { applyNovaAction } from "../../shared/action.js"
import { type NovaPatch } from "../../shared/nova.js"

export function applyStepsNova({ set, sized }: NovaPatch) {
  applyNovaAction({ set, sized }, "prevTrigger", "outline")
  applyNovaAction({ set, sized }, "nextTrigger", "solid")
}
