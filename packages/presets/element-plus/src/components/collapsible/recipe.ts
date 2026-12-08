import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: collapse-item.scss (adapted design patterns). */
export const collapsibleRecipe = {
  slots: ["root", "trigger", "content"],
  base: {
    root: {
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
    trigger: {
      transition:
        "color 100ms, background-color 100ms, border-color 100ms, box-shadow 100ms",
      _reducedMotion: { transition: "none" },
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "space-between",
      maxWidth: "100%",
      paddingInline: "12px",
      cursor: "pointer",
      _disabled: {
        cursor: "not-allowed",
        color: "disabledText",
        bg: "disabledBg",
        borderColor: "disabledBorder",
      },
      boxSizing: "border-box",
      gap: "6px",
      padding: "8px 15px",
      fontSize: "md",
      lineHeight: 1,
      whiteSpace: "nowrap",
      height: "{sizes.control.md}",
      border: "1px solid {colors.input}",
      borderRadius: "{radii.md}",
      bg: "controlSurface",
      color: "text",
      fontFamily: "{fonts.body}",
      fontWeight: "medium",
      boxShadow: "none",
      outline: "none",
      "@media (hover: hover)": {
        _hover: {
          bg: "primarySoft",
          borderColor: "primaryBorder",
          color: "primary",
        },
      },
      _active: {
        bg: "primarySoft",
        borderColor: "primary",
        color: "primary",
      },
      _focusVisible: {
        outline: "2px solid {colors.primaryLight5}",
        outlineOffset: "1px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
      width: "100%",
    },
    content: {
      boxSizing: "border-box",
      "&[data-state=open]": {
        animation: "rd-element-collapse-in 300ms ease-in-out",
        _reducedMotion: { animation: "none" },
      },
      "&[data-state=closed]:not([hidden])": {
        animation: "rd-element-collapse-out 300ms ease-in-out",
        _reducedMotion: { animation: "none" },
      },
      _reducedMotion: { animation: "none" },
      paddingBlockStart: "12px",
    },
  },
  variants: {
    size: {
      sm: {
        trigger: {
          minH: "control.sm",
          fontSize: "sm",
          height: "{sizes.control.sm}",
          minHeight: "{sizes.control.sm}",
          paddingInline: "11px",
        },
      },
      md: {
        trigger: {
          minH: "control.md",
          fontSize: "md",
          height: "{sizes.control.md}",
          minHeight: "{sizes.control.md}",
          paddingInline: "15px",
        },
      },
      lg: {
        trigger: {
          minH: "control.lg",
          fontSize: "md",
          height: "{sizes.control.lg}",
          minHeight: "{sizes.control.lg}",
          paddingInline: "19px",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
