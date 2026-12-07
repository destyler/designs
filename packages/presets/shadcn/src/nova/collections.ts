import { controlSizes, glyph, popupRing, type NovaPatch } from "./shared.js"
export function applyCollections({ set, sized }: NovaPatch) {
  // Collection surfaces share the same Nova menu ring, tighter item spacing
  // and official rounded-lg container / rounded-md item anatomy.
  set("breadcrumbs", "list", {
    gap: "6px",
    "@media (min-width: 640px)": { gap: "6px" },
  })
  set("breadcrumbs", "item", { gap: "4px" })
  set("avatar", "root", {
    overflow: "visible",
    "&::after": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "50%",
      border: "1px solid {colors.hairline}",
      pointerEvents: "none",
      mixBlendMode: "{effects.avatarBlend}",
    },
  })
  set("avatar", "image", { borderRadius: "50%" })
  set("avatar", "fallback", {
    borderRadius: "50%",
    bg: "mutedSurface",
    color: "secondary",
    fontSize: "md",
  })
  sized("avatar", "sm", "fallback", { fontSize: "sm" })
  set("avatar-group", "root", { display: "flex" })
  set("avatar-group", "count", { bg: "mutedSurface" })
  sized("avatar-group", "sm", "count", { fontSize: "md" })
  set("collapse", "itemTrigger", {
    gap: "normal",
    padding: "10px 0",
    borderRadius: "{radii.lg}",
    border: "1px solid transparent",
  })
  set("collapse", "itemContent", { padding: "0 0 10px" })
  set("collapse", "itemIndicator", {
    color: "secondary",
    width: "16px",
    height: "16px",
    fontSize: 0,
    display: "grid",
    placeItems: "center",
    lineHeight: 0,
    "&::after": glyph("m6 9 6 6 6-6"),
  })
  set("navigation-menu", "list", { gap: 0 })
  set("navigation-menu", "trigger", {
    borderRadius: "{radii.lg}",
    padding: "6px 10px",
  })
  set("navigation-menu", "link", { borderRadius: "{radii.lg}", padding: "8px" })
  set("navigation-menu", "content", {
    border: 0,
    borderRadius: "{radii.lg}",
    boxShadow: popupRing + ", {shadows.small}",
    backgroundColor: "{colors.popover}",
    color: "{colors.popoverForeground}",
  })
  set("tabs", "list", {
    backgroundColor: "{colors.mutedSurface}",
    "&:not([data-orientation=vertical])": { height: "32px" },
  })
  set("tabs", "trigger", { padding: "2px 6px", minHeight: 0 })
  for (const size of controlSizes) {
    const height = "calc({sizes.control." + size + "} - 7px)"
    sized("tabs", size, "trigger", { minHeight: height, height })
    sized("tabs", size, "list", {
      "&:not([data-orientation=vertical])": {
        height: "{sizes.control." + size + "}",
      },
    })
  }
  set("toggle", "root", {
    gap: "4px",
    rounded: "lg",
    boxShadow: "none",
    _hover: { bg: "mutedSurface", color: "foreground" },
    _pressed: { bg: "mutedSurface", color: "foreground" },
  })
  sized("toggle", "sm", "root", { rounded: "md" })
  set("toggle-group", "root", { borderRadius: "{radii.lg}" })
  set("toggle-group", "item", {
    paddingInline: "8px",
    "&:first-child": {
      borderStartStartRadius: "{radii.lg}",
      borderEndStartRadius: "{radii.lg}",
    },
    "&:last-child": {
      borderStartEndRadius: "{radii.lg}",
      borderEndEndRadius: "{radii.lg}",
    },
    '&[aria-pressed="true"]': { bg: "mutedSurface", color: "foreground" },
  })
  // Nova Calendar: the official style sets --cell-size to spacing(7)
  // and --cell-radius to radius-md. Preserve Kit's keyboard navigation.
  set("calendar", "root", {
    width: "min(100%, calc(7 * {sizes.control.sm} + 16px))",
    padding: "8px",
  })
  set("calendar", "tableCellTrigger", {
    minHeight: "{sizes.control.sm}",
    borderRadius: "{radii.lg}",
    fontWeight: "normal",
    "&[data-selected]": { fontWeight: "normal" },
    "&[data-today]:not([data-selected])": {
      backgroundColor: "{colors.mutedSurface}",
      color: "{colors.foreground}",
      borderColor: "transparent",
    },
    "&[data-outside-range]": {
      visibility: "visible",
      color: "{colors.secondary}",
      pointerEvents: "none",
      textDecoration: "none",
      opacity: "1!important",
    },
    _disabled: { color: "secondary", opacity: 0.5, textDecoration: "none" },
  })
  set("calendar", "table", {
    marginTop: "8px",
    borderCollapse: "separate",
    borderSpacing: "0 8px",
  })
  set("calendar", "prevTrigger", {
    minHeight: "{sizes.control.sm}",
    minWidth: "{sizes.control.sm}",
    borderRadius: "{radii.md}",
  })
  set("calendar", "nextTrigger", {
    minHeight: "{sizes.control.sm}",
    minWidth: "{sizes.control.sm}",
    borderRadius: "{radii.md}",
  })
  set("calendar", "tableHeader", { padding: 0, lineHeight: "18px" })
  for (const [slot, path] of [
    ["prevTrigger", "m15 18-6-6 6-6"],
    ["nextTrigger", "m9 18 6-6-6-6"],
  ])
    set("calendar", slot, {
      fontSize: 0,
      lineHeight: 0,
      "&::after": glyph(path),
    })
  sized("calendar", "md", "tableCellTrigger", {
    minHeight: "{sizes.control.sm}",
  })
  sized("calendar", "sm", "root", {
    width: "min(100%, calc(7 * {sizes.control.sm} + 16px))",
  })
  sized("calendar", "lg", "root", {
    width: "min(100%, calc(7 * {sizes.control.lg} + 32px))",
  })
}
