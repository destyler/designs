import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: check-tag.scss, button.scss (adapted design patterns). */
export const toggleRecipe = {
  slots: ["root"],
  base: {
    root: {
      transition: "background-color 300ms, border-color 300ms, color 300ms",
      _reducedMotion: { transition: "none" },
      display: "inline-flex",
      justifyContent: "center",
      alignItems: "center",
      maxWidth: "100%",
      paddingInline: "8px",
      gap: "6px",
      whiteSpace: "nowrap",
      lineHeight: 1,
      overflowWrap: "anywhere",
      cursor: "pointer",
      _disabled: {
        cursor: "not-allowed",
        color: "disabledText",
        bg: "disabledBg",
        borderColor: "disabledBorder",
      },
      fontFamily: "{fonts.body}",
      color: "text",
      boxSizing: "border-box",
      height: "{sizes.control.md}",
      border: "1px solid {colors.input}",
      borderRadius: "{radii.md}",
      bg: "controlSurface",
      fontWeight: "medium",
      fontSize: "md",
      padding: "8px 15px",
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
      _pressed: {
        bg: "primary",
        borderColor: "primary",
        color: "onPrimary",
      },
      _selected: {
        bg: "primary",
        borderColor: "primary",
        color: "onPrimary",
      },
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          minH: "{sizes.control.sm}",
          minW: "{sizes.control.sm}",
          fontSize: "sm",
          paddingInline: "11px",
          h: "{sizes.control.sm}",
          height: "{sizes.control.sm}",
          minHeight: "{sizes.control.sm}",
        },
      },
      md: {
        root: {
          minH: "{sizes.control.md}",
          minW: "{sizes.control.md}",
          fontSize: "md",
          h: "{sizes.control.md}",
          paddingInline: "15px",
          height: "{sizes.control.md}",
          minHeight: "{sizes.control.md}",
        },
      },
      lg: {
        root: {
          minH: "{sizes.control.lg}",
          minW: "{sizes.control.lg}",
          fontSize: "md",
          paddingInline: "19px",
          h: "{sizes.control.lg}",
          height: "{sizes.control.lg}",
          minHeight: "{sizes.control.lg}",
        },
      },
    },
    variant: {
      outline: {
        root: {
          _pressed: {
            bg: "primarySoft",
            color: "primary",
            borderColor: "primary",
          },
        },
      },
      solid: {
        root: {
          _pressed: {
            bg: "primary",
            color: "onPrimary",
          },
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
    variant: "outline",
  },
} satisfies Recipe
