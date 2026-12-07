import { applyNovaAction } from "../../shared/action.js"
import { type NovaPatch } from "../../shared/nova.js"

export function applyFileUploadNova({ set, sized }: NovaPatch) {
  applyNovaAction({ set, sized }, "trigger", "solid")
  applyNovaAction({ set, sized }, "itemDeleteTrigger", "outline")
}
