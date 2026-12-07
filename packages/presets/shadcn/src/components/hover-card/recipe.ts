import type { Recipe } from "@destyler-ui/system"

export const hoverCardRecipe = {
  slots: ["root", "trigger", "positioner", "content", "title", "description"],
  base: {
    root: { display: "inline-block", maxInlineSize: "100%" },
    trigger: {
      color: "{colors.foreground}",
      textDecoration: "none",
      textUnderlineOffset: ".16em",
      _focusVisible: {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "{colors.ring}",
        boxShadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
      },
      "@media (hover: hover)": { _hover: { textDecoration: "none" } },
    },
    positioner: { display: "block", zIndex: "{zIndex.modal}" },
    content: {
      boxSizing: "border-box",
      border: 0,
      borderRadius: "{radii.lg}",
      background: "{colors.popover}",
      color: "{colors.popoverForeground}",
      boxShadow:
        "0 0 0 1px color-mix(in oklch,{colors.foreground} 10%,transparent), {shadows.overlay}",
      fontFamily: "{fonts.body}",
      overflowWrap: "anywhere",
      zIndex: "{zIndex.modal}",
      transformOrigin: "var(--transform-origin,center)",
      outline: "none",
      _open: { animation: "rd-shadcn-enter 100ms ease-out" },
      _reducedMotion: { animation: "none" },
      gap: 0,
      maxInlineSize: "100%",
      lineHeight: "20px",
      "&:not([hidden])": { display: "grid" },
      rounded: "lg",
    },
    title: { fontWeight: "{fontWeights.semibold}" },
    description: { color: "{colors.popoverForeground}" },
  },
  variants: {
    size: {
      sm: {
        content: {
          padding: "{spacing.sm}",
          fontSize: "{fontSizes.sm}",
          inlineSize: "min(15rem, calc(100vw - 24px))",
        },
      },
      md: {
        content: {
          padding: "10px",
          fontSize: "{fontSizes.md}",
          inlineSize: "min(16rem, calc(100vw - 24px))",
        },
      },
      lg: {
        content: {
          padding: "{spacing.lg}",
          fontSize: "{fontSizes.lg}",
          inlineSize: "min(22rem, calc(100vw - 24px))",
        },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
