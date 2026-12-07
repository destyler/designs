import { glyph, popupRing, type NovaPatch } from "../../shared/nova.js"

export function applyNavigationMenuNova({ set }: NovaPatch) {
  set("list", { gap: 0 })

  set("trigger", {
    borderRadius: "{radii.lg}",
    padding: "6px 10px",
  })

  set("link", { borderRadius: "{radii.lg}", padding: "8px" })

  set("content", {
    border: 0,
    borderRadius: "{radii.lg}",
    boxShadow: popupRing + ", {shadows.small}",
    backgroundColor: "{colors.popover}",
    color: "{colors.popoverForeground}",
  })

  set("trigger", {
    boxShadow: "none",
    backgroundColor: "transparent",
    minHeight: "calc({sizes.control.md} + 4px)",
    justifyContent: "center",
    gap: "4px",
    fontWeight: "medium",
    lineHeight: "20px",
    "&:not(:disabled):hover": { backgroundColor: "{colors.mutedSurface}" },
    "& > span[aria-hidden=true]": {
      fontSize: 0,
      lineHeight: 0,
      width: "12px",
      height: "12px",
      display: "grid",
      placeItems: "center",
      transition: "transform 150ms",
      "&::after": glyph("m6 9 6 6 6-6", "12px"),
    },
    "&[aria-expanded=true]": {
      backgroundColor:
        "color-mix(in oklch,{colors.mutedSurface} 50%,transparent)",
      "&:hover": { backgroundColor: "{colors.mutedSurface}" },
      "&:focus-visible": { backgroundColor: "{colors.mutedSurface}" },
      "& > span[aria-hidden=true]": { transform: "rotate(180deg)" },
    },
  })

  set("link", { boxShadow: "none", lineHeight: "20px" })

  // A disclosure must not reflow or vertically displace sibling triggers.
  set("content", {
    position: "absolute",
    insetBlockStart: "100%",
    marginBlockStart: "8px",
    insetInlineStart: 0,
    width: "max-content",
    maxInlineSize: "min(24rem,calc(100vw - 24px))",
    zIndex: "{zIndex.modal}",
    border: 0,
    boxShadow:
      "0 0 0 1px color-mix(in oklch,{colors.foreground} 10%,transparent), {shadows.overlay}",
  })
}
