import { controlSizes, type NovaPatch } from "../../shared/nova.js"

export function applyNumberInputNova({ set, sized }: NovaPatch) {
  // A native input contributes its intrinsic width to the auto-sized grid
  // track even with minWidth:0 on the input itself. Allow the track and its
  // flex control to shrink to the actual container at every control size.
  set("root", {
    gridTemplateColumns: "minmax(0,1fr)",
    "&:has([data-part=input][aria-invalid=true]) [data-part=label]": {
      color: "{colors.destructive}",
    },
  })

  set("control", {
    minWidth: 0,
    border: "1px solid {colors.input}",
    rounded: "lg",
    bg: "controlSurface",
    boxShadow: "none",
    "&:has([data-part=input]:focus-visible)": {
      borderColor: "ring",
      boxShadow: "0 0 0 3px {colors.ringHalf}",
      _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
    },
    // The input group has a single outer border. Reflect the invalid
    // native input on that border, following the Nova Field state.
    "&:has([data-part=input][aria-invalid=true])": {
      borderColor: "{colors.invalidBorder}",
      boxShadow: "0 0 0 3px {colors.invalidRing}",
      _forcedColors: { outline: "1px solid CanvasText", boxShadow: "none" },
    },
    "&:has([data-part=input][aria-invalid=true]:focus-visible)": {
      borderColor: "{colors.invalidBorder}",
      boxShadow: "0 0 0 3px {colors.invalidRing}",
      _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
    },
  })

  set("description", { margin: "6px 0 0", textAlign: "start" })

  set("input", {
    border: 0,
    bg: "transparent",
    lineHeight: "20px",
    outline: "none",
    _focusVisible: { outline: "none", boxShadow: "none" },
    _invalid: { color: "{colors.destructive}" },
  })

  for (const slot of ["decrementTrigger", "incrementTrigger"])
    set(slot, {
      border: 0,
      bg: "transparent",
      borderRadius: "{radii.md}",
      _hover: { bg: "mutedSurface" },
      _focusVisible: {
        outline: "2px solid transparent",
        outlineOffset: 0,
        boxShadow: "inset 0 0 0 2px {colors.ringHalf}",
        _forcedColors: { outlineColor: "Highlight", boxShadow: "none" },
      },
    })

  for (const size of controlSizes)
    sized(size, "input", {
      minH: "calc({sizes.control." + size + "} - 2px)",
    })
}
