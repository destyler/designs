import {
  controlSizes,
  glyph,
  popupRing,
  outlineButton,
  type NovaPatch,
} from "../../shared/nova.js"

export function applyMenuNova({ set, sized }: NovaPatch) {
  set("trigger", outlineButton)
  for (const size of controlSizes)
    sized(size, "trigger", {
      height: "{sizes.control." + size + "}",
      minHeight: "{sizes.control." + size + "}",
      fontSize: size === "sm" ? "0.8rem" : "{fontSizes.md}",
    })

  set("trigger", {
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

  set("content", {
    border: 0,
    borderRadius: "{radii.lg}",
    rounded: "lg",
    boxShadow: popupRing + ", {shadows.overlay}",
    _open: { animation: "rd-shadcn-enter 100ms ease-out" },
  })

  set("content", {
    inlineSize: "var(--reference-width)",
    _focusVisible: {
      outline: "none",
      boxShadow: popupRing + ", {shadows.overlay}",
      _forcedColors: { outline: "1px solid Highlight", boxShadow: "none" },
    },
  })

  set("item", {
    gap: "6px",
    padding: "4px 6px",
    borderRadius: "{radii.md}",
  })
}
