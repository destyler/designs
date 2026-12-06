import {
  controlSizes,
  glyph,
  popupRing,
  outlineButton,
  type NovaPatch,
} from "./shared.js"
export function applyOverlays({ set, sized }: NovaPatch) {
  // Ready actions that stand in for upstream Button variant=outline
  // use the actual Nova button surface, not legacy elevated controls.
  for (const [family, slot] of [
    ["popover", "trigger"],
    ["popover", "closeTrigger"],
    ["tooltip", "trigger"],
    ["menu", "trigger"],
    ["collapsible", "trigger"],
  ] as const) {
    set(family, slot, outlineButton)
    for (const size of controlSizes)
      sized(family, size, slot, {
        height: "{sizes.control." + size + "}",
        minHeight: "{sizes.control." + size + "}",
        fontSize: size === "sm" ? "0.8rem" : "{fontSizes.md}",
      })
  }
  set("menu", "trigger", {
    paddingInlineEnd: "8px",
    "& > span[aria-hidden=true]": {
      fontSize: 0,
      lineHeight: 0,
      display: "grid",
      placeItems: "center",
      width: "16px",
      height: "16px",
      color: "inherit",
      "&::after": glyph("m6 9 6 6 6-6"),
    },
  })
  set("popover", "body", { "&:empty": { display: "none" } })
  set("hover-card", "trigger", {
    color: "{colors.foreground}",
    textDecoration: "none",
    _hover: { textDecoration: "none" },
  })
  set("fieldset", "root", { padding: 0 })
  for (const size of controlSizes) sized("fieldset", size, "root", { p: 0 })
  sized("fieldset", "md", "legend", { fontSize: "lg" })

  // Pagination is an outline active button, not a solid-primary selection.
  for (const slot of ["prevTrigger", "item", "nextTrigger"]) {
    set("pagination", slot, {
      border: "1px solid transparent",
      borderRadius: "{radii.lg}",
      boxShadow: "none",
      backgroundColor: "transparent",
      fontWeight: "medium",
      paddingInline: "10px",
      "&[aria-current=page]": {
        backgroundColor: "{colors.outlineButtonSurface}",
        borderColor: "{colors.outlineButtonBorder}",
        color: "{colors.foreground}",
        fontWeight: "medium",
      },
    })
  }
  set("pagination", "prevTrigger", {
    display: "inline-flex",
    gap: "6px",
    paddingInlineStart: "6px",
    "@media (max-width:639px)": {
      fontSize: 0,
      gap: 0,
      paddingInline: 0,
      minWidth: "{sizes.control.md}",
    },
    "&::before": glyph("m15 18-6-6 6-6"),
  })

  set("pagination", "nextTrigger", {
    display: "inline-flex",
    gap: "6px",
    paddingInlineEnd: "6px",
    "@media (max-width:639px)": {
      fontSize: 0,
      gap: 0,
      paddingInline: 0,
      minWidth: "{sizes.control.md}",
    },
    "&::after": glyph("m9 18 6-6-6-6"),
  })

  set("pagination", "root", { gap: "2px" })

  for (const family of ["menu", "combobox", "popover", "hover-card"]) {
    set(family, "content", {
      border: 0,
      borderRadius: "{radii.lg}",
      rounded: "lg",
      boxShadow: popupRing + ", {shadows.overlay}",
      _open: { animation: "rd-shadcn-enter 100ms ease-out" },
    })
  }
  set("menu", "content", {
    inlineSize: "var(--reference-width)",
    _focusVisible: {
      outline: "none",
      boxShadow: popupRing + ", {shadows.overlay}",
      _forcedColors: { outline: "1px solid Highlight", boxShadow: "none" },
    },
  })
  set("collapsible", "content", { paddingBlockStart: 0 })
  set("menu", "item", {
    gap: "6px",
    padding: "4px 6px",
    borderRadius: "{radii.md}",
  })
  set("combobox", "control", {
    rounded: "lg",
    boxShadow: "none",
    bg: "controlSurface",
    "&:has([data-part=input]:focus-visible)": {
      borderColor: "ring",
      boxShadow: "0 0 0 3px {colors.ringHalf}",
      _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
    },
  })
  set("combobox", "label", { lineHeight: 1 })
  set("combobox", "input", {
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
    set("combobox", slot, {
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
    sized("combobox", size, "trigger", { minW: "24px" })
    sized("combobox", size, "clearTrigger", { minW: "24px" })
  }

  set("combobox", "content", {
    // Kit mounts its list as this single popup; the official Base UI has
    // a separate list with a 72-spacing cap minus the 9-spacing input row.
    maxHeight: "min(252px,var(--available-height,252px))",
  })
  set("combobox", "item", { padding: "4px 32px 4px 6px", rounded: "md" })
  set("popover", "content", {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    lineHeight: "20px",
  })
  set("popover", "title", {
    fontWeight: "medium",
    fontSize: "md",
    lineHeight: "20px",
    margin: 0,
  })
  set("hover-card", "content", { gap: 0, lineHeight: "20px" })
  set("hover-card", "description", { color: "{colors.popoverForeground}" })
  set("popover", "description", {
    margin: "-8px 0 0",
    lineHeight: "20px",
  })
  set("popover", "body", { marginBlock: 0 })
  for (const family of ["popover", "hover-card"])
    sized(family, "md", "content", { padding: "10px" })
  set("tooltip", "content", {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    position: "relative",
    "&::after": {
      content: '""',
      position: "absolute",
      width: "10px",
      height: "10px",
      borderRadius: "2px",
      backgroundColor: "{colors.foreground}",
      left: "50%",
      top: "-4px",
      transform: "translateX(-50%) rotate(45deg)",
      pointerEvents: "none",
    },
    '&[data-placement^="top"]::after': { top: "auto", bottom: "-4px" },
    '&[data-placement^="left"]::after': {
      left: "auto",
      right: "-4px",
      top: "50%",
      transform: "translateY(-50%) rotate(45deg)",
    },
    '&[data-placement^="right"]::after': {
      left: "-4px",
      top: "50%",
      transform: "translateY(-50%) rotate(45deg)",
    },
  })
}
