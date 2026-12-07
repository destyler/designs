import { glyph, type NovaPatch } from "../../shared/nova.js"

export function applyPaginationNova({ set }: NovaPatch) {
  // Pagination is an outline active button, not a solid-primary selection.
  for (const slot of ["prevTrigger", "item", "nextTrigger"]) {
    set(slot, {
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

  set("prevTrigger", {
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

  set("nextTrigger", {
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

  set("root", { gap: "2px" })
}
