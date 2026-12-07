import { type NovaPatch } from "../../shared/nova.js"

export function applyBreadcrumbsNova({ set }: NovaPatch) {
  // Collection surfaces share the same Nova menu ring, tighter item spacing
  // and official rounded-lg container / rounded-md item anatomy.
  set("list", {
    gap: "6px",
    "@media (min-width: 640px)": { gap: "6px" },
  })

  set("item", { gap: "4px" })

  set("link", {
    _focusVisible: {
      outline: "1px solid {colors.ringHalf}",
      outlineOffset: "2px",
      _forcedColors: { outlineColor: "Highlight" },
    },
  })
}
