import { type NovaPatch } from "../../shared/nova.js"

export function applyScrollAreaNova({ set }: NovaPatch) {
  set("content", { p: 0 })

  // Kit clips its viewport's outer shadow. Paint the same focus indicator
  // on the enclosing root so the ring is visible rather than just computed.
  set("root", {
    "&:has([data-part=viewport]:focus-visible)": {
      outline: "1px solid {colors.ringHalf}",
      outlineOffset: 0,
      boxShadow: "0 0 0 3px {colors.ringHalf}",
      _forcedColors: { outlineColor: "Highlight", boxShadow: "none" },
    },
  })

  set("viewport", {
    outline: "none",
    _focusVisible: { outline: "none", boxShadow: "none" },
    scrollbarWidth: "none !important",
    "&::-webkit-scrollbar": { display: "none" },
  })

  set("scrollbar", {
    display: "flex",
    padding: "1px",
    boxSizing: "border-box",
    transitionProperty: "color,background-color",
    transitionDuration: "150ms",
    backgroundColor: "transparent",
  })

  set("thumb", {
    display: "block",
    backgroundColor: "{colors.hairline}",
    border: "1px solid transparent",
    backgroundClip: "padding-box",
    borderRadius: "999px",
  })

  set("corner", {
    display: "block",
    backgroundColor: "transparent",
  })
}
