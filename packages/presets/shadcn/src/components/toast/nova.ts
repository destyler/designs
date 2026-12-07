import { glyph, type NovaPatch } from "../../shared/nova.js"

export function applyToastNova({ set, sized }: NovaPatch) {
  set("root", {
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
  set("region", {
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

  sized("md", "region", {
    inlineSize: "min(356px,calc(100vw - 2rem))",
  })

  sized("md", "root", {
    padding: "16px",
    fontSize: "13px",
    lineHeight: "18px",
  })

  set("title", {
    fontSize: "13px",
    lineHeight: "1.5",
    fontWeight: "medium",
  })

  set("body", { display: "flex", flexDirection: "column", gap: "2px" })

  set("description", {
    fontSize: "13px",
    lineHeight: "1.4",
    color: "{colors.toastDescription}",
  })

  set("closeTrigger", {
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

  sized("md", "closeTrigger", {
    minBlockSize: "24px",
    minHeight: "24px",
    fontSize: 0,
  })
}
