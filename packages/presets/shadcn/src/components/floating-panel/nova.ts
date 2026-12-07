import { applyNovaAction } from "../../shared/action.js"
import { popupRing, type NovaPatch } from "../../shared/nova.js"

export function applyFloatingPanelNova({ set, sized }: NovaPatch) {
  applyNovaAction({ set, sized }, "trigger", "solid")
  applyNovaAction({ set, sized }, "closeTrigger", "outline")

  set("content", {
    border: 0,
    rounded: "lg",
    borderRadius: "{radii.lg}",
    boxShadow: popupRing + ", {shadows.overlay}",
    backgroundColor: "{colors.popover}",
    color: "{colors.popoverForeground}",
  })
}
