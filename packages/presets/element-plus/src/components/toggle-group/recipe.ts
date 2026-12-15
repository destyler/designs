import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk segmented.scss geometry, adapted for multiple independent selections. */
export const toggleGroupRecipe = {
  slots: ["root", "item"],
  base: {
    root: {
      display: "inline-flex",
      flexWrap: "wrap",
      alignItems: "stretch",
      minWidth: 0,
      maxWidth: "100%",
      boxSizing: "border-box",
      minHeight: "32px",
      width: "fit-content",
      fontFamily: "{fonts.body}",
      color: "text",
      bg: "mutedSurface",
      borderRadius: "{radii.md}",
      padding: "2px",
      '&[data-orientation="vertical"]': {
        flexDirection: "column",
      },
    },
    item: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flex: "1 1 auto",
      boxSizing: "border-box",
      minWidth: 0,
      border: 0,
      borderRadius: "2px",
      padding: "0 11px",
      minHeight: "28px",
      fontFamily: "{fonts.body}",
      fontSize: "md",
      fontWeight: "normal",
      lineHeight: "normal",
      color: "text",
      bg: "transparent",
      cursor: "pointer",
      outline: "none",
      transition: "background-color 300ms, color 300ms",
      _reducedMotion: { transition: "none" },
      '&:not([data-disabled]):not([disabled]):not([data-state="on"]):not([aria-pressed=true])':
        {
          _hover: { bg: "fillDark", color: "foreground" },
          _active: { bg: "fillDarker" },
        },
      _focusVisible: {
        zIndex: 10,
        outline: "2px solid {colors.primary}",
        outlineOffset: "1px",
        _forcedColors: { outline: "2px solid Highlight" },
      },
      _disabled: { cursor: "not-allowed", color: "placeholder" },
      '&:is([data-state="on"],[aria-pressed=true],[data-selected])': {
        bg: "primary",
        color: "onPrimary",
        _disabled: { bg: "primaryLight5", color: "onPrimary" },
      },
      '&[data-orientation="vertical"]': { padding: "11px" },
    },
  },
  variants: {
    size: {
      sm: {
        root: { minHeight: "24px", borderRadius: "{radii.sm}" },
        item: {
          minHeight: "20px",
          fontSize: "md",
          borderRadius: "1px",
          padding: "0 7px",
          '&[data-orientation="vertical"]': { padding: "7px" },
        },
      },
      md: {},
      lg: {
        root: { minHeight: "40px" },
        item: { minHeight: "36px", fontSize: "lg" },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
