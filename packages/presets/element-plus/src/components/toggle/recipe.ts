import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk check-tag.scss; solid variant is a Destyler extension. */
export const toggleRecipe = {
  slots: ["root"],
  base: {
    root: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      maxWidth: "100%",
      whiteSpace: "nowrap",
      cursor: "pointer",
      fontFamily: "{fonts.body}",
      fontWeight: "bold",
      fontSize: "14px",
      lineHeight: "14px",
      padding: "7px 15px",
      border: 0,
      borderRadius: "{radii.md}",
      outline: "none",
      color: "info",
      bg: "infoLight9",
      transition: "all 300ms cubic-bezier(.645,.045,.355,1)",
      _reducedMotion: { transition: "none" },
      _hover: { bg: "infoLight7" },
      _focusVisible: {
        outline: "2px solid {colors.primary}",
        outlineOffset: "2px",
        _forcedColors: { outline: "2px solid Highlight" },
      },
      _disabled: {
        cursor: "not-allowed",
        color: "disabledText",
        bg: "infoLight9",
        _hover: { bg: "infoLight9" },
      },
      '&:is([data-state="on"],[aria-pressed=true])': {
        bg: "primaryLight8",
        color: "primary",
        _hover: { bg: "primaryBorder" },
        _disabled: {
          bg: "primaryLight8",
          color: "disabledText",
          _hover: { bg: "primaryLight8" },
        },
      },
    },
  },
  variants: {
    size: {
      sm: {
        root: { fontSize: "12px", lineHeight: "12px", padding: "6px 11px" },
      },
      md: {},
      lg: { root: { padding: "13px 19px" } },
    },
    variant: {
      outline: {},
      solid: {
        root: {
          '&:is([data-state="on"],[aria-pressed=true])': {
            bg: "primary",
            color: "onPrimary",
            _hover: { bg: "primaryHover" },
            _disabled: {
              bg: "primaryLight5",
              color: "onPrimary",
              _hover: { bg: "primaryLight5" },
            },
          },
        },
      },
    },
  },
  defaultVariants: { size: "md", variant: "outline" },
} satisfies Recipe
