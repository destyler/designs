import { controlSizes, glyph, outlineButton, type NovaPatch } from "./shared.js"
export function applyLayout({ set, sized, recipes }: NovaPatch) {
  // Nova places only the previous/next arrows alongside the slide.
  // Reserve their 48px gutters inside the available width so mobile consumers
  // do not need additional wrapper CSS or incur horizontal overflow.
  set("carousel", "root", {
    "&:has([data-part=control])": { marginInline: "48px" },
  })
  set("carousel", "control", {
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
  set("carousel", "indicatorGroup", {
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
  set("carousel", "status", {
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
  for (const size of controlSizes) sized("carousel", size, "item", { p: 0 })
  // Actual source CarouselPrevious/Next use icon-sm, not icon.
  for (const [slot, path] of [
    ["prevTrigger", "m15 18-6-6 6-6"],
    ["nextTrigger", "m9 18 6-6-6-6"],
  ]) {
    set("carousel", slot, {
      ...outlineButton,
      borderRadius: "999px",
      fontSize: 0,
      lineHeight: 0,
      padding: 0,
      pointerEvents: "auto",
      "&::after": glyph(path),
    })
    sized("carousel", "md", slot, {
      width: "{sizes.control.sm}",
      height: "{sizes.control.sm}",
      minHeight: "{sizes.control.sm}",
      minWidth: "{sizes.control.sm}",
      fontSize: 0,
      paddingInline: 0,
    })
  }
  set("carousel", "indicator", {
    boxShadow: "none",
    minHeight: "{sizes.control.sm}",
    minWidth: "{sizes.control.sm}",
  })
  set("scroll-area", "content", { p: 0 })
  set("breadcrumbs", "link", {
    _focusVisible: {
      outline: "1px solid {colors.ringHalf}",
      outlineOffset: "2px",
      _forcedColors: { outlineColor: "Highlight" },
    },
  })
  // Kit clips its viewport's outer shadow. Paint the same focus indicator
  // on the enclosing root so the ring is visible rather than just computed.
  set("scroll-area", "root", {
    "&:has([data-part=viewport]:focus-visible)": {
      outline: "1px solid {colors.ringHalf}",
      outlineOffset: 0,
      boxShadow: "0 0 0 3px {colors.ringHalf}",
      _forcedColors: { outlineColor: "Highlight", boxShadow: "none" },
    },
  })
  set("scroll-area", "viewport", {
    outline: "none",
    _focusVisible: { outline: "none", boxShadow: "none" },
    scrollbarWidth: "none !important",
    "&::-webkit-scrollbar": { display: "none" },
  })
  set("scroll-area", "scrollbar", {
    display: "flex",
    padding: "1px",
    boxSizing: "border-box",
    transitionProperty: "color,background-color",
    transitionDuration: "150ms",
    backgroundColor: "transparent",
  })
  set("scroll-area", "thumb", {
    display: "block",
    backgroundColor: "{colors.hairline}",
    border: "1px solid transparent",
    backgroundClip: "padding-box",
    borderRadius: "999px",
  })
  set("scroll-area", "corner", {
    display: "block",
    backgroundColor: "transparent",
  })
  delete recipes.splitter.base?.resizeTrigger?.[
    "&:is(:hover, :focus-visible):not([data-disabled])"
  ]
  set("splitter", "resizeTrigger", {
    color: "{colors.hairline}",
    zIndex: 1,
    outline: "none",
    "&:hover:not([data-disabled])": { color: "{colors.hairline}" },
    "&:focus-visible:not([data-disabled])": { color: "{colors.hairline}" },
    _focusVisible: {
      outline: "2px solid transparent",
      outlineOffset: "2px",
      "&:not([data-rd-pointer-focus])::before": {
        boxShadow: "0 0 0 1px {colors.ring}",
        _forcedColors: {
          outline: "1px solid Highlight",
          boxShadow: "none",
        },
      },
    },
    "&::after": {
      content: '""',
      position: "absolute",
      width: "4px",
      height: "24px",
      borderRadius: "{radii.lg}",
      backgroundColor: "{colors.hairline}",
      _forcedColors: { backgroundColor: "ButtonText" },
    },
  })
  // Only the one-pixel divider consumes layout space. Keep the full 24px
  // pointer target by overlapping half of it into each adjacent pane.
  const splitterOrientation = recipes.splitter.variants!.orientation!
  splitterOrientation.horizontal.resizeTrigger!.marginInline = "-11.5px"
  splitterOrientation.vertical.resizeTrigger!.marginBlock = "-11.5px"
  splitterOrientation.horizontal.root![
    '& [data-scope="splitter"][data-part="root"]'
  ] = { minBlockSize: "calc(8rem - 2px)" }
  splitterOrientation.vertical.resizeTrigger!["&::after"] = {
    width: "24px",
    height: "4px",
  }
  set("navigation-menu", "trigger", {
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
  set("navigation-menu", "link", { boxShadow: "none", lineHeight: "20px" })
  // A disclosure must not reflow or vertically displace sibling triggers.
  set("navigation-menu", "content", {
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
  set("toast", "root", {
    position: "relative",
    gridTemplateColumns: "minmax(0,1fr)",
    gap: 0,
    boxShadow: "0 4px 12px rgb(0 0 0 / 10%)",
    transitionProperty:
      "transform,opacity,height,inline-size,inset-inline-end,box-shadow",
    transitionDuration: "400ms,400ms,400ms,400ms,400ms,200ms",
    transitionTimingFunction: "ease",
    _reducedMotion: { transition: "none" },
    "&[data-type=success]": {
      borderInlineStart: "1px solid {colors.hairline}",
    },
    "&[data-rd-toast-tone]": {
      gridTemplateColumns: "16px minmax(0,1fr)",
      alignItems: "center",
      columnGap: "6px",
    },
    "&[data-rd-toast-tone=success]::before": glyph(
      "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M9 12l2 2 4-4",
    ),
    "&[data-rd-toast-tone=info]::before": glyph(
      "M12 16v-4 M12 8h.01 M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20",
    ),
  })
  // Collapse the presentation, without changing Kit's natural-height
  // measurements or its native expanded offsets. The inline height:auto
  // measurement still wins over the collapsed CSS height.
  set("toast", "region", {
    "@media (min-width: 601px)": {
      bottom: "max(env(safe-area-inset-bottom,0px),24px) !important",
      insetInlineEnd: "calc(env(safe-area-inset-right,0px) + 24px) !important",
    },
    "&:not([data-rd-toast-expanded]):not(:focus-within) [data-scope=toast][data-part=root][data-sibling][data-mounted][data-state=open]":
      {
        transform:
          "translateY(calc(-14px * var(--index) - var(--first-height) * 0.025 * var(--index)))",
        inlineSize: "calc(100% - 5% * var(--index))",
        insetInlineEnd: "calc(2.5% * var(--index))",
        height: "calc(var(--first-height) * (1 - 0.05 * var(--index)))",
        "& > :not([data-ghost])": { opacity: 0, pointerEvents: "none" },
        "&::before": { opacity: 0 },
      },
  })
  sized("toast", "md", "region", {
    inlineSize: "min(356px,calc(100vw - 2rem))",
  })
  sized("toast", "md", "root", {
    padding: "16px",
    fontSize: "13px",
    lineHeight: "18px",
  })
  set("toast", "title", {
    fontSize: "13px",
    lineHeight: "1.5",
    fontWeight: "medium",
  })
  set("toast", "body", { display: "flex", flexDirection: "column", gap: "2px" })
  set("toast", "description", {
    fontSize: "13px",
    lineHeight: "1.4",
    color: "{colors.toastDescription}",
  })
  set("toast", "closeTrigger", {
    position: "absolute",
    insetBlockStart: "-9px",
    insetInlineStart: "-9px",
    width: "24px",
    height: "24px",
    minInlineSize: "24px",
    minBlockSize: "24px",
    padding: 0,
    display: "grid",
    placeItems: "center",
    fontSize: 0,
    border: 0,
    backgroundColor: "transparent",
    "& > span": { display: "none" },
    "&::before": {
      content: '""',
      position: "absolute",
      width: "20px",
      height: "20px",
      border: "1px solid {colors.hairline}",
      borderRadius: "50%",
      backgroundColor: "{colors.popover}",
    },
    "&::after": {
      ...glyph("M18 6 6 18 M6 6 18 18", "12px"),
      position: "relative",
    },
  })
  sized("toast", "md", "closeTrigger", {
    minBlockSize: "24px",
    minHeight: "24px",
    fontSize: 0,
  })
}
