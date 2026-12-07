import { applyNovaAction } from "../../shared/action.js"
import { popupRing, type NovaPatch } from "../../shared/nova.js"

export function applyTourNova({ set, sized }: NovaPatch) {
  applyNovaAction({ set, sized }, "trigger", "outline")
  applyNovaAction({ set, sized }, "closeTrigger", "outline")
  applyNovaAction({ set, sized }, "backTrigger", "outline")
  applyNovaAction({ set, sized }, "nextTrigger", "solid")

  set("content", {
    border: 0,
    rounded: "lg",
    borderRadius: "{radii.lg}",
    boxShadow: popupRing + ", {shadows.overlay}",
    backgroundColor: "{colors.popover}",
    color: "{colors.popoverForeground}",
  })
}
