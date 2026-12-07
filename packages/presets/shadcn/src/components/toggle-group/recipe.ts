import type { Recipe } from "@destyler-ui/system"

export const toggleGroupRecipe = {
  slots: ["root", "item"],
  base: {
    root: {
      display: "flex",
      flexWrap: "wrap",
      gap: 0,
      alignItems: "center",
      minWidth: 0,
      width: "fit-content",
      borderRadius: "{radii.lg}",
      '&[data-orientation="vertical"]': { flexDirection: "column" },
    },
    item: {
      boxSizing: "border-box",
      minWidth: 0,
      maxWidth: "100%",
      border: "1px solid {colors.input}",
      rounded: "md",
      shadow: "control",
      bg: "transparent",
      color: "foreground",
      font: "inherit",
      px: "md",
      _focusVisible: {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "ring",
        boxShadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
      },
      _invalid: { borderColor: "destructive" },
      _disabled: { opacity: "disabled", cursor: "not-allowed" },
      display: "inline-flex",
      justifyContent: "center",
      alignItems: "center",
      fontWeight: "medium",
      cursor: "pointer",
      overflowWrap: "anywhere",
      flexShrink: 0,
      paddingInline: "8px",
      lineHeight: "20px",
      borderRadius: 0,
      boxShadow: "none",
      "&:first-child": {
        borderStartStartRadius: "{radii.lg}",
        borderEndStartRadius: "{radii.lg}",
      },
      "&:last-child": {
        borderStartEndRadius: "{radii.lg}",
        borderEndEndRadius: "{radii.lg}",
      },
      "&:not(:first-child)": { borderInlineStartWidth: 0 },
      "&:focus-visible": { zIndex: 10 },
      '&[aria-pressed="true"]': { bg: "mutedSurface", color: "foreground" },
      "@media (hover: hover)": { _hover: { bg: "highlight" } },
    },
  },
  variants: {
    size: {
      sm: {
        item: {
          minHeight: "{sizes.control.sm}",
          fontSize: "0.8rem",
          height: "{sizes.control.sm}",
        },
      },
      md: {
        item: {
          minHeight: "{sizes.control.md}",
          fontSize: "md",
          height: "{sizes.control.md}",
        },
      },
      lg: {
        item: {
          minHeight: "{sizes.control.lg}",
          fontSize: "md",
          height: "{sizes.control.lg}",
        },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
