import { glyph, type NovaPatch } from "../../shared/nova.js"

export function applyCalendarNova({ set, sized }: NovaPatch) {
  // Nova Calendar: the official style sets --cell-size to spacing(7)
  // and --cell-radius to radius-md. Preserve Kit's keyboard navigation.
  set("root", {
    width: "min(100%, calc(7 * {sizes.control.sm} + 16px))",
    padding: "8px",
  })

  set("tableCellTrigger", {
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

  set("table", {
    marginTop: "8px",
    borderCollapse: "separate",
    borderSpacing: "0 8px",
  })

  set("prevTrigger", {
    minHeight: "{sizes.control.sm}",
    minWidth: "{sizes.control.sm}",
    borderRadius: "{radii.md}",
  })

  set("nextTrigger", {
    minHeight: "{sizes.control.sm}",
    minWidth: "{sizes.control.sm}",
    borderRadius: "{radii.md}",
  })

  set("tableHeader", { padding: 0, lineHeight: "18px" })

  for (const [slot, path] of [
    ["prevTrigger", "m15 18-6-6 6-6"],
    ["nextTrigger", "m9 18 6-6-6-6"],
  ])
    set(slot, {
      fontSize: 0,
      lineHeight: 0,
      "&::after": glyph(path),
    })

  sized("md", "tableCellTrigger", {
    minHeight: "{sizes.control.sm}",
  })

  sized("sm", "root", {
    width: "min(100%, calc(7 * {sizes.control.sm} + 16px))",
  })

  sized("lg", "root", {
    width: "min(100%, calc(7 * {sizes.control.lg} + 32px))",
  })
}
