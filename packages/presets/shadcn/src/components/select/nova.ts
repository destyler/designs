import { glyph, popupRing, type NovaPatch } from "../../shared/nova.js"
import { invalid } from "../../shared/invalid.js"

export function applySelectNova({ set, sized }: NovaPatch) {
  set("trigger", {
    gap: "6px",
    rounded: "lg",
    boxShadow: "none",
    transitionProperty:
      "color,background-color,border-color,outline-color,text-decoration-color,fill,stroke",
    userSelect: "none",
    _focusVisible: {
      borderColor: "ring",
      boxShadow: "0 0 0 3px {colors.ringHalf}",
      _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
    },
  })

  set("valueText", {
    display: "flex",
    flex: 1,
    textAlign: "start",
    gap: "6px",
  })

  set("indicator", {
    opacity: 1,
    "&::after": {
      ...glyph("m6 9 6 6 6-6"),
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: "translate(-50%,-50%)",
    },
  })

  set("content", {
    minWidth: "max(9rem,var(--reference-width))",
    border: 0,
    rounded: "lg",
    boxShadow: popupRing + ", {shadows.overlay}",
    _open: { animation: "rd-shadcn-enter 100ms ease-out" },
  })

  set("item", { rounded: "md", gap: "6px" })

  set("itemIndicator", {
    width: "16px",
    height: "16px",
    color: "inherit",
    "&::after": glyph("M20 6 9 17l-5-5"),
  })

  for (const size of ["sm", "md", "lg"] as const) {
    sized(size, "trigger", {
      minH: "control." + size,
      h: "control." + size,
      padding: "8px 8px 8px 10px",
      fontSize: "md",
      ...(size === "sm" ? { rounded: "md" } : {}),
    })
    sized(size, "item", { padding: "4px 32px 4px 6px" })
  }

  set("trigger", {
    _invalid: { ...invalid, color: "{colors.destructive}" },
  })

  set("label", {
    _invalid: { color: "{colors.destructive}" },
    _disabled: { opacity: "disabled" },
  })
}
