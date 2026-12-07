import { applyNovaAction } from "../../shared/action.js"
import { type NovaPatch } from "../../shared/nova.js"

export function applyClipboardNova({ set, sized }: NovaPatch) {
  applyNovaAction({ set, sized }, "copyTrigger", "solid")

  set("input", {
    rounded: "lg",
    boxShadow: "none",
    paddingInline: "10px",
    "&::placeholder": { color: "{colors.secondary}", opacity: 1 },
  })
}
