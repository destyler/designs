import { applyNovaAction } from "../../shared/action.js"
import { type NovaPatch } from "../../shared/nova.js"

export function applySignatureNova({ set, sized }: NovaPatch) {
  applyNovaAction({ set, sized }, "clearTrigger", "outline")

  set("control", { rounded: "lg" })
}
