import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: segmented.scss, button-group.scss. */
export const toggleGroupRecipe = {
  slots: ["root", "item"],
  base: {
    root: {
      display: "flex",
      flexWrap: "wrap",
      gap: "2px",
      alignItems: "center",
      minWidth: 0,
      width: "fit-content",
      '&[data-orientation="vertical"]': {
        flexDirection: "column",
      },
      fontFamily: "{fonts.body}",
      color: "foreground",
      bg: "mutedSurface",
      borderRadius: "{radii.md}",
      padding: "2px",
    },
    item: {
      transition: "background-color 300ms, border-color 300ms, color 300ms",
      _reducedMotion: { transition: "none" },
      boxSizing: "border-box",
      minWidth: 0,
      maxWidth: "100%",
      px: "md",
      _disabled: {
        cursor: "not-allowed",
        color: "disabledText",
        bg: "disabledBg",
        borderColor: "disabledBorder",
      },
      display: "inline-flex",
      justifyContent: "center",
      alignItems: "center",
      cursor: "pointer",
      overflowWrap: "anywhere",
      flexShrink: 0,
      paddingInline: "8px",
      lineHeight: 1,
      "&:focus-visible": {
        zIndex: 10,
      },
      gap: "6px",
      height: "{sizes.control.md}",
      border: "1px solid {colors.input}",
      borderRadius: "{radii.md}",
      bg: "controlSurface",
      color: "text",
      fontFamily: "{fonts.body}",
      fontWeight: "medium",
      fontSize: "md",
      padding: "8px 15px",
      whiteSpace: "nowrap",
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
        item: {
          minHeight: "{sizes.control.sm}",
          fontSize: "sm",
          height: "{sizes.control.sm}",
          paddingInline: "11px",
        },
      },
      md: {
        item: {
          minHeight: "{sizes.control.md}",
          fontSize: "md",
          height: "{sizes.control.md}",
          paddingInline: "15px",
        },
      },
      lg: {
        item: {
          minHeight: "{sizes.control.lg}",
          fontSize: "md",
          height: "{sizes.control.lg}",
          paddingInline: "19px",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
