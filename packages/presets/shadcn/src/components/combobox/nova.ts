import {
  controlSizes,
  glyph,
  popupRing,
  type NovaPatch,
} from "../../shared/nova.js"

export function applyComboboxNova({ set, sized }: NovaPatch) {
  for (const size of controlSizes) {
    const height = "{sizes.control." + size + "}"
    sized(size, "input", {
      minH: "calc(" + height + " - 2px)",
      height: "calc(" + height + " - 2px)",
      fontSize: "lg",
      lineHeight: "24px",
      "@media (min-width:768px)": { fontSize: "md", lineHeight: "20px" },
    })
    sized(size, "trigger", { minW: height })
    sized(size, "clearTrigger", { minW: height })
  }

  set("content", {
    border: 0,
    borderRadius: "{radii.lg}",
    rounded: "lg",
    boxShadow: popupRing + ", {shadows.overlay}",
    _open: { animation: "rd-shadcn-enter 100ms ease-out" },
  })

  set("control", {
    rounded: "lg",
    boxShadow: "none",
    bg: "controlSurface",
    "&:has([data-part=input]:focus-visible)": {
      borderColor: "ring",
      boxShadow: "0 0 0 3px {colors.ringHalf}",
      _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
    },
  })

  set("label", { lineHeight: 1 })

  set("input", {
    bg: "transparent",
    paddingInline: "10px",
    outline: "none",
    _focusVisible: { outline: "none", boxShadow: "none" },
    "&::placeholder": { color: "{colors.secondary}", opacity: 1 },
  })

  for (const [slot, path] of [
    ["trigger", "m6 9 6 6 6-6"],
    ["clearTrigger", "M18 6 6 18 M6 6 18 18"],
  ]) {
    set(slot, {
      display: "grid",
      placeItems: "center",
      color: "secondary",
      padding: 0,
      backgroundColor: "transparent",
      "& > span": { display: "none" },
      "&::after": glyph(path),
    })
  }

  for (const size of controlSizes) {
    sized(size, "trigger", { minW: "24px" })
    sized(size, "clearTrigger", { minW: "24px" })
  }

  set("content", {
    // Kit mounts its list as this single popup; the official Base UI has
    // a separate list with a 72-spacing cap minus the 9-spacing input row.
    maxHeight: "min(252px,var(--available-height,252px))",
  })

  set("item", { padding: "4px 32px 4px 6px", rounded: "md" })
}
