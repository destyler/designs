import type { Style } from "@destyler-ui/system"
import {
  controlSizes,
  popupRing,
  outlineButton,
  type NovaPatch,
} from "./shared.js"
export function applyExtensions({ set, sized }: NovaPatch) {
  // Destyler-only families have no equivalent shadcn component. Compose
  // the same official Nova input/button, chip and overlay visual patterns
  // while preserving their own behavior and geometry.
  const solidButton: Style = {
    ...outlineButton,
    border: "1px solid transparent",
    backgroundColor: "{colors.primary}",
    color: "{colors.onPrimary}",
    _hover: {
      backgroundColor: "color-mix(in oklch,{colors.primary} 80%,transparent)",
      color: "{colors.onPrimary}",
    },
  }
  for (const [family, slot, kind] of [
    ["clipboard", "copyTrigger", "solid"],
    ["edit", "editTrigger", "outline"],
    ["edit", "submitTrigger", "solid"],
    ["edit", "cancelTrigger", "outline"],
    ["file-upload", "trigger", "solid"],
    ["steps", "prevTrigger", "outline"],
    ["steps", "nextTrigger", "solid"],
    ["floating-panel", "trigger", "solid"],
    ["floating-panel", "closeTrigger", "outline"],
    ["signature", "clearTrigger", "outline"],
    ["timer", "actionTrigger", "solid"],
    ["timer", "resetTrigger", "outline"],
    ["tour", "trigger", "outline"],
    ["tour", "backTrigger", "outline"],
    ["tour", "nextTrigger", "solid"],
  ] as const) {
    set(family, slot, kind === "solid" ? solidButton : outlineButton)
    for (const size of controlSizes)
      sized(family, size, slot, {
        minHeight: "{sizes.control." + size + "}",
        height: "{sizes.control." + size + "}",
        fontSize: size === "sm" ? "0.8rem" : "{fontSizes.md}",
      })
  }
  for (const family of ["clipboard", "edit", "color-picker"])
    set(family, "input", {
      rounded: "lg",
      boxShadow: "none",
      paddingInline: "10px",
      "&::placeholder": { color: "{colors.secondary}", opacity: 1 },
    })
  for (const slot of ["valueSwatch", "swatchTrigger"])
    set("color-picker", slot, { rounded: "lg" })
  set("dynamic", "control", {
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
  set("dynamic", "input", {
    outline: "none",
    _focusVisible: { outline: "none", boxShadow: "none" },
  })
  set("dynamic", "itemPreview", {
    rounded: "sm",
    bg: "mutedSurface",
    border: 0,
    gap: "4px",
    fontWeight: "medium",
    fontSize: "sm",
  })
  for (const size of controlSizes) {
    sized("dynamic", size, "itemPreview", { minHeight: "21px", fontSize: "sm" })
    sized("dynamic", size, "input", { minHeight: "24px" })
  }
  set("number-input", "control", {
    border: "1px solid {colors.input}",
    rounded: "lg",
    bg: "controlSurface",
    boxShadow: "none",
    "&:has([data-part=input]:focus-visible)": {
      borderColor: "ring",
      boxShadow: "0 0 0 3px {colors.ringHalf}",
      _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
    },
  })
  set("number-input", "description", { margin: "6px 0 0", textAlign: "start" })
  set("number-input", "input", {
    border: 0,
    bg: "transparent",
    lineHeight: "20px",
    outline: "none",
    _focusVisible: { outline: "none", boxShadow: "none" },
  })
  for (const slot of ["decrementTrigger", "incrementTrigger"])
    set("number-input", slot, {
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
    sized("number-input", size, "input", {
      minH: "calc({sizes.control." + size + "} - 2px)",
    })
  for (const family of ["floating-panel", "tour"])
    set(family, "content", {
      border: 0,
      rounded: "lg",
      borderRadius: "{radii.lg}",
      boxShadow: popupRing + ", {shadows.overlay}",
      backgroundColor: "{colors.popover}",
      color: "{colors.popoverForeground}",
    })
  for (const slot of ["branchControl", "item"])
    set("tree", slot, {
      borderRadius: "{radii.md}",
      gap: "6px",
      _selected: {
        backgroundColor: "{colors.mutedSurface}",
        color: "{colors.foreground}",
        fontWeight: "medium",
      },
    })
  set("signature", "control", { rounded: "lg" })
  // QRCode's white scanning surface and signed input geometry are functional
  // constraints, not a visual theme choice, so leave those unchanged.
}
