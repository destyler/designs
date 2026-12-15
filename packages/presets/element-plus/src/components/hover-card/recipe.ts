import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: popover.scss (adapted design patterns). */
export const hoverCardRecipe = {
  slots: ["root", "trigger", "positioner", "content", "title", "description"],
  base: {
    root: {
      display: "inline-block",
      maxInlineSize: "100%",
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
    trigger: {
      overflowWrap: "anywhere",
      color: "primary",
      textDecoration: "none",
      "@media (hover: hover)": {
        _hover: {
          color: "primaryHover",
          textDecoration: "underline",
        },
      },
      _focusVisible: {
        outline: "2px solid {colors.primaryLight5}",
        outlineOffset: "1px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
    },
    positioner: {
      display: "block",
      zIndex: "{zIndex.modal}",
    },
    content: {
      "&[data-state=open]": {
        animation: "rd-element-fade-in 300ms cubic-bezier(.55,0,.1,1)",
        _reducedMotion: { animation: "none" },
      },
      "&[data-state=closed]:not([hidden])": {
        animation: "rd-element-fade-out 300ms cubic-bezier(.55,0,.1,1)",
        _reducedMotion: { animation: "none" },
      },
      _reducedMotion: { animation: "none" },
      boxSizing: "border-box",
      fontFamily: "{fonts.body}",
      overflowWrap: "anywhere",
      zIndex: "{zIndex.modal}",
      transformOrigin: "var(--transform-origin,top)",
      gap: 0,
      maxInlineSize: "100%",
      lineHeight: 1.4,
      "&:not([hidden])": {
        display: "grid",
      },
      border: "1px solid {colors.hairline}",
      borderRadius: "{radii.md}",
      bg: "popover",
      color: "text",
      boxShadow: "{shadows.overlay}",
      padding: "12px",
    },
    title: {
      color: "foreground",
      fontWeight: "normal",
      fontSize: "16px",
      lineHeight: 1,
      marginBlockEnd: "12px",
    },
    description: {
      fontSize: "14px",
      lineHeight: 1.4,
      color: "text",
      margin: 0,
    },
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
          padding: "12px",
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
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
