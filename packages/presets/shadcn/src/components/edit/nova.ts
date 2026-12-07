import { applyNovaAction } from "../../shared/action.js"
import { type NovaPatch } from "../../shared/nova.js"

export function applyEditNova({ set, sized }: NovaPatch) {
  applyNovaAction({ set, sized }, "editTrigger", "outline")
  applyNovaAction({ set, sized }, "submitTrigger", "solid")
  applyNovaAction({ set, sized }, "cancelTrigger", "outline")

  set("input", {
    rounded: "lg",
    boxShadow: "none",
    paddingInline: "10px",
    "&::placeholder": { color: "{colors.secondary}", opacity: 1 },
  })
}
