import { controlSizes, type NovaPatch } from "../../shared/nova.js"

export function applyDynamicNova({ set, sized }: NovaPatch) {
  set("control", {
    rounded: "lg",
    gap: "4px",
    bg: "controlSurface",
    padding: "4px 8px",
    _focusWithin: {
      borderColor: "ring",
      boxShadow: "0 0 0 3px {colors.ringHalf}",
      _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
    },
  })

  set("input", {
    outline: "none",
    _focusVisible: { outline: "none", boxShadow: "none" },
  })

  set("itemPreview", {
    rounded: "sm",
    bg: "mutedSurface",
    border: 0,
    gap: "4px",
    fontWeight: "medium",
    fontSize: "sm",
  })

  for (const size of controlSizes) {
    sized(size, "itemPreview", { minHeight: "21px", fontSize: "sm" })
    sized(size, "input", { minHeight: "24px" })
  }
}
