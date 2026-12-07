import type { Recipe } from "@destyler-ui/system"
import { glyph } from "../../shared/glyph.js"

export const toastRecipe = {
  slots: ["root", "title", "description", "closeTrigger", "region", "body"],
  base: {
    region: {
      zIndex: "{zIndex.toast} !important",
      "@media (min-width: 601px)": {
        bottom: "max(env(safe-area-inset-bottom,0px),24px) !important",
        insetInlineEnd:
          "calc(env(safe-area-inset-right,0px) + 24px) !important",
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
    },
    root: {
      boxSizing: "border-box",
      border: "1px solid {colors.hairline}",
      borderRadius: "{radii.lg}",
      background: "{colors.popover}",
      color: "{colors.popoverForeground}",
      boxShadow: "0 4px 12px rgb(0 0 0 / 10%)",
      fontFamily: "{fonts.body}",
      overflowWrap: "anywhere",
      display: "grid",
      gridTemplateColumns: "minmax(0,1fr)",
      alignItems: "start",
      gap: 0,
      inlineSize: "100%",
      transform: "translate(var(--x,0px), var(--y,0px))",
      opacity: "var(--opacity,1)",
      zIndex: "var(--z-index,1)",
      "&[data-type=success]": {
        borderInlineStart: "1px solid {colors.hairline}",
      },
      "&[data-state=closed]": { visibility: "hidden" },
      position: "relative",
      transitionProperty:
        "transform,opacity,height,inline-size,inset-inline-end,box-shadow",
      transitionDuration: "400ms,400ms,400ms,400ms,400ms,200ms",
      transitionTimingFunction: "ease",
      _reducedMotion: { transition: "none" },
      "&[data-rd-toast-tone]": {
        gridTemplateColumns: "16px minmax(0,1fr)",
        alignItems: "center",
        columnGap: "6px",
      },
      "&[data-rd-toast-tone=success]::before": {
        ...glyph("M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20 M9 12l2 2 4-4"),
      },
      "&[data-rd-toast-tone=info]::before": {
        ...glyph("M12 16v-4 M12 8h.01 M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20"),
      },
    },
    title: {
      fontWeight: "medium",
      overflowWrap: "anywhere",
      fontSize: "13px",
      lineHeight: "1.5",
    },
    description: {
      color: "{colors.toastDescription}",
      fontSize: "13px",
      lineHeight: "1.4",
      overflowWrap: "anywhere",
    },
    closeTrigger: {
      boxSizing: "border-box",
      minInlineSize: "24px",
      padding: 0,
      border: 0,
      borderRadius: "{radii.sm}",
      background: "transparent",
      color: "inherit",
      cursor: "pointer",
      _focusVisible: {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "{colors.ring}",
        boxShadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
      },
      position: "absolute",
      insetBlockStart: "-9px",
      insetInlineStart: "-9px",
      width: "24px",
      height: "24px",
      minBlockSize: "24px",
      display: "grid",
      placeItems: "center",
      fontSize: 0,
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
    },
    body: {
      minInlineSize: 0,
      overflowWrap: "anywhere",
      display: "flex",
      flexDirection: "column",
      gap: "2px",
    },
  },
  variants: {
    size: {
      sm: {
        region: { inlineSize: "min(18rem, calc(100vw - 2rem))" },
        root: { padding: "{spacing.sm}", fontSize: "{fontSizes.sm}" },
        closeTrigger: {
          minBlockSize: "{sizes.control.sm}",
          fontSize: "{fontSizes.sm}",
        },
      },
      md: {
        region: { inlineSize: "min(356px,calc(100vw - 2rem))" },
        root: { padding: "16px", fontSize: "13px", lineHeight: "18px" },
        closeTrigger: { minBlockSize: "24px", fontSize: 0, minHeight: "24px" },
      },
      lg: {
        region: { inlineSize: "min(26rem, calc(100vw - 2rem))" },
        root: { padding: "{spacing.lg}", fontSize: "{fontSizes.lg}" },
        closeTrigger: {
          minBlockSize: "{sizes.control.lg}",
          fontSize: "{fontSizes.lg}",
        },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
