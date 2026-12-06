import { controlSizes, glyph, popupRing, type NovaPatch } from "./shared.js"
export function applyControls({ set, sized, recipes }: NovaPatch) {
  set("select", "trigger", {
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
  set("select", "valueText", {
    display: "flex",
    flex: 1,
    textAlign: "start",
    gap: "6px",
  })
  set("select", "indicator", {
    opacity: 1,
    "&::after": {
      ...glyph("m6 9 6 6 6-6"),
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: "translate(-50%,-50%)",
    },
  })
  set("select", "content", {
    minWidth: "max(9rem,var(--reference-width))",
    border: 0,
    rounded: "lg",
    boxShadow: popupRing + ", {shadows.overlay}",
    _open: { animation: "rd-shadcn-enter 100ms ease-out" },
  })
  set("select", "item", { rounded: "md", gap: "6px" })
  set("select", "itemIndicator", {
    width: "16px",
    height: "16px",
    color: "inherit",
    "&::after": glyph("M20 6 9 17l-5-5"),
  })
  for (const size of ["sm", "md", "lg"] as const) {
    sized("select", size, "trigger", {
      minH: "control." + size,
      h: "control." + size,
      padding: "8px 8px 8px 10px",
      fontSize: "md",
      ...(size === "sm" ? { rounded: "md" } : {}),
    })
    sized("select", size, "item", { padding: "4px 32px 4px 6px" })
  }

  set("checkbox", "control", {
    boxShadow: "none",
    transitionProperty:
      "color,background-color,border-color,outline-color,text-decoration-color,fill,stroke",
  })
  set("checkbox", "indicator", { "&::after": glyph("M20 6 9 17l-5-5", "14px") })
  set("switch", "control", { boxShadow: "none" })
  for (const size of ["sm", "md", "lg"]) {
    sized("checkbox", size, "root", { minHeight: 0 })
    sized("switch", size, "root", { minH: 0 })
  }

  set("dialog", "trigger", {
    minH: "control.md",
    h: "control.md",
    padding: "0 10px",
    gap: "6px",
    rounded: "lg",
    border: "1px solid transparent",
    backgroundClip: "padding-box",
    userSelect: "none",
    _hover: {
      backgroundColor: "color-mix(in oklch,{colors.primary} 80%,transparent)",
    },
  })
  set("dialog", "backdrop", {
    backgroundColor: "rgb(0 0 0 / 10%)",
    backdropFilter: "blur(4px)",
    _open: { animation: "rd-shadcn-fade 100ms ease-out" },
  })
  set("dialog", "content", {
    border: 0,
    rounded: "xl",
    bg: "popover",
    color: "popoverForeground",
    boxShadow: popupRing,
    fontSize: "md",
    _open: { animation: "rd-shadcn-enter 100ms ease-out" },
  })
  set("dialog", "title", {
    fontWeight: "medium",
    fontSize: "lg",
    lineHeight: 1,
    paddingInline: 0,
    paddingInlineEnd: "28px",
    textAlign: "start",
  })
  set("dialog", "description", { textAlign: "start" })
  for (const size of ["sm", "md", "lg"] as const)
    sized("dialog", size, "content", {
      width: "min({sizes.dialog." + size + "},100%)",
      padding: "16px",
    })
  set("dialog", "closeTrigger", {
    width: "28px",
    height: "28px",
    rounded: "md",
    opacity: 1,
    _hover: { bg: "highlight" },
    "&::before": { display: "none" },
    "&::after": glyph("M18 6 6 18 M6 6 18 18"),
  })

  // Inputs, choice controls and progress: Nova uses a 28/32/36 control
  // scale and a 4px progress/slider track. The component sizes are independent
  // of the legacy recipe options, so preserve the public sm/md/lg axes.
  set("field", "input", {
    rounded: "lg",
    padding: "4px 10px",
    boxShadow: "none",
    transitionProperty:
      "color,background-color,border-color,outline-color,text-decoration-color,fill,stroke",
    "&::placeholder": { color: "{colors.secondary}", opacity: 1 },
    _disabled: {
      opacity: "disabled",
      cursor: "not-allowed",
      backgroundColor: "color-mix(in oklch,{colors.input} 50%,transparent)",
    },
  })
  set("field", "label", { lineHeight: "1.375" })
  set("field", "error", { color: "destructive", fontWeight: "normal" })
  // Base Nova explicitly paints invalid controls even before keyboard focus.
  // The ordinary, non-invalid focus ring still requires focus-visible.
  const invalid = {
    borderColor: "{colors.invalidBorder}",
    boxShadow: "0 0 0 3px {colors.invalidRing}",
    _focusVisible: {
      borderColor: "{colors.invalidBorder}",
      boxShadow: "0 0 0 3px {colors.invalidRing}",
      _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
    },
    _forcedColors: { outline: "1px solid CanvasText", boxShadow: "none" },
  }
  for (const [family, slot] of [
    ["field", "input"],
    ["select", "trigger"],
  ] as const)
    set(family, slot, {
      _invalid: { ...invalid, color: "{colors.destructive}" },
    })
  for (const family of ["checkbox", "switch"]) {
    // The inherited combined selector must not be nested: appending
    // a checked predicate to a comma-separated selector would match one
    // unchecked branch. Keep the measured visual control as the target.
    const root = recipes[family].base?.root
    if (root)
      delete root[
        '&:has(input[aria-invalid=true]) [data-part="control"], &[data-invalid] [data-part="control"]'
      ]
    const invalidChoice = {
      borderColor: "{colors.invalidBorder}",
      boxShadow: "0 0 0 3px {colors.invalidRing}",
      ...(family === "checkbox"
        ? { "&[data-state=checked]": { borderColor: "{colors.primary}" } }
        : {}),
      _forcedColors: { outline: "1px solid CanvasText", boxShadow: "none" },
    }
    set(family, "root", {
      '&[data-invalid] [data-part="control"]': invalidChoice,
      '&:has(input[aria-invalid=true]) [data-part="control"]': invalidChoice,
      '&[data-invalid]:has(input:focus-visible) [data-part="control"]': {
        ...invalidChoice,
        _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
      },
    })
  }
  for (const family of ["checkbox", "switch"])
    set(family, "label", { _invalid: { color: "{colors.destructive}" } })
  for (const family of ["field", "select"])
    set(family, "label", {
      _invalid: { color: "{colors.destructive}" },
      _disabled: { opacity: "disabled" },
    })
  set("fieldset", "root", { gap: "16px" })
  set("fieldset", "legend", { marginBlockEnd: "6px", paddingInline: 0 })
  for (const size of controlSizes) {
    const height = "{sizes.control." + size + "}"
    sized("field", size, "input", { minHeight: height, height })
    sized("otp-input", size, "input", {
      width: height,
      height,
      minHeight: height,
      fontSize: "md",
    })
    sized("toggle", size, "root", {
      minH: height,
      h: height,
      minW: height,
      paddingInline: "10px",
      fontSize: size === "sm" ? "0.8rem" : "md",
    })
    sized("toggle-group", size, "item", {
      minHeight: height,
      height,
      fontSize: size === "sm" ? "0.8rem" : "md",
    })
    sized("combobox", size, "input", {
      minH: "calc(" + height + " - 2px)",
      height: "calc(" + height + " - 2px)",
      fontSize: "lg",
      lineHeight: "24px",
      "@media (min-width:768px)": { fontSize: "md", lineHeight: "20px" },
    })
    sized("combobox", size, "trigger", { minW: height })
    sized("combobox", size, "clearTrigger", { minW: height })
  }
  set("otp-input", "input", {
    "&::placeholder": { color: "transparent" },
    boxShadow: "none",
    "&:first-of-type": {
      borderStartStartRadius: "{radii.lg}",
      borderEndStartRadius: "{radii.lg}",
    },
    "&:last-of-type": {
      borderStartEndRadius: "{radii.lg}",
      borderEndEndRadius: "{radii.lg}",
      borderInlineEndWidth: "1px",
    },
  })
  set("radio-group", "itemControl", {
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
  set("radio-group", "label", { fontWeight: "medium", lineHeight: 1 })
  set("radio-group", "items", { gap: "8px" })
  set("radio-group", "itemText", { lineHeight: 1 })
  for (const size of controlSizes)
    sized("radio-group", size, "item", { minH: 0 })
  for (const size of controlSizes) {
    sized("slider", size, "root", {
      "--rd-slider-thumb": "{sizes.sliderThumb." + size + "}",
      "--rd-slider-track": "{sizes.sliderTrack." + size + "}",
    })
  }
  const horizontal = recipes.slider.variants!.orientation!.horizontal
  horizontal.control = {
    ...horizontal.control,
    minHeight: "var(--rd-slider-track)",
  }
  set("slider", "track", { bg: "mutedSurface" })
  set("slider", "thumb", {
    border: "1px solid {colors.ring}",
    boxShadow: "none",
    _hover: { boxShadow: "0 0 0 3px {colors.ringHalf}" },
    _focusVisible: {
      outline: "2px solid transparent",
      boxShadow: "0 0 0 3px {colors.ringHalf}",
      _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
    },
  })
  set("progress", "root", { display: "flex", flexWrap: "wrap", gap: "12px" })
  set("progress", "track", {
    display: "flex",
    alignItems: "center",
    overflow: "hidden auto",
    bg: "mutedSurface",
  })
  for (const size of controlSizes)
    sized("progress", size, "track", {
      height: "{sizes.progressTrack." + size + "}",
    })
}
