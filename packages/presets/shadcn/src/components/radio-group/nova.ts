import { controlSizes, type NovaPatch } from "../../shared/nova.js"

export function applyRadioGroupNova({ set, sized }: NovaPatch) {
  set("itemControl", {
    boxShadow: "none",
    _checked: { bg: "primary", borderColor: "primary", color: "onPrimary" },
    _checkedDot: {
      content: '""',
      width: "50%",
      height: "50%",
      borderRadius: "50%",
      bg: "onPrimary",
      _forcedColors: {
        backgroundColor: "Highlight",
        forcedColorAdjust: "none",
      },
    },
  })

  set("label", { fontWeight: "medium", lineHeight: 1 })

  set("items", { gap: "8px" })

  set("itemText", { lineHeight: 1 })

  for (const size of controlSizes) sized(size, "item", { minH: 0 })
}
