import {
  controlSizes,
  glyph,
  outlineButton,
  type NovaPatch,
} from "../../shared/nova.js"

export function applyCarouselNova({ set, sized }: NovaPatch) {
  // Nova places only the previous/next arrows alongside the slide.
  // Reserve their 48px gutters inside the available width so mobile consumers
  // do not need additional wrapper CSS or incur horizontal overflow.
  set("root", {
    "&:has([data-part=control])": { marginInline: "48px" },
  })

  set("control", {
    position: "absolute",
    insetInline: "-48px",
    insetBlockStart: "50%",
    transform: "translateY(-50%)",
    justifyContent: "space-between",
    flexWrap: "nowrap",
    margin: 0,
    pointerEvents: "none",
    // Opt-in dots stay in flow below the slides, independently of the arrows.
    "&:has([data-rd-dots=true])": {
      position: "static",
      transform: "none",
      marginBlockStart: "8px",
      justifyContent: "center",
      "& > [data-part=prev-trigger], & > [data-part=next-trigger]": {
        position: "absolute",
        insetBlockStart: "calc(50% - 16px)",
        transform: "translateY(-50%)",
      },
      "& > [data-part=prev-trigger]": { insetInlineStart: "-48px" },
      "& > [data-part=next-trigger]": { insetInlineEnd: "-48px" },
    },
  })

  set("indicatorGroup", {
    display: "none",
    "&[data-rd-dots=true]": { display: "flex", gap: 0, pointerEvents: "auto" },
    "&[data-rd-dots=true] [data-part=indicator]": {
      minHeight: "24px",
      minWidth: "24px",
      width: "24px",
      height: "24px",
      padding: 0,
      border: 0,
      borderRadius: "50%",
      backgroundColor: "transparent",
      fontSize: 0,
      color: "secondary",
      "&::after": {
        content: '""',
        width: "8px",
        height: "8px",
        borderRadius: "50%",
        backgroundColor: "currentColor",
      },
      "&[aria-current=true]": {
        color: "primary",
        backgroundColor: "transparent",
      },
      _focusVisible: {
        outline: "1px solid {colors.ringHalf}",
        outlineOffset: 0,
      },
      _forcedColors: {
        color: "CanvasText",
        "&[aria-current=true]": { color: "Highlight" },
      },
    },
  })

  // Keep the native status live region present for assistive technology.
  set("status", {
    position: "absolute",
    width: "1px",
    height: "1px",
    margin: "-1px",
    padding: 0,
    overflow: "hidden",
    clipPath: "inset(50%)",
    whiteSpace: "nowrap",
    borderWidth: 0,
  })

  for (const size of controlSizes) sized(size, "item", { p: 0 })

  // Actual source CarouselPrevious/Next use icon-sm, not icon.
  for (const [slot, path] of [
    ["prevTrigger", "m15 18-6-6 6-6"],
    ["nextTrigger", "m9 18 6-6-6-6"],
  ]) {
    set(slot, {
      ...outlineButton,
      borderRadius: "999px",
      fontSize: 0,
      lineHeight: 0,
      padding: 0,
      pointerEvents: "auto",
      "&::after": glyph(path),
    })
    sized("md", slot, {
      width: "{sizes.control.sm}",
      height: "{sizes.control.sm}",
      minHeight: "{sizes.control.sm}",
      minWidth: "{sizes.control.sm}",
      fontSize: 0,
      paddingInline: 0,
    })
  }

  set("indicator", {
    boxShadow: "none",
    minHeight: "{sizes.control.sm}",
    minWidth: "{sizes.control.sm}",
  })
}
