import type { Recipe } from "@destyler-ui/system"
import {
  focus,
  disabled,
  control,
  button,
  flex,
  size,
  defaultVariants,
} from "../../shared/form.js"

export const toggleGroupRecipe = {
  slots: ["root", "item"],
  base: {
    root: {
      ...flex,
      alignItems: "center",
      width: "fit-content",
      gap: 0,
      borderRadius: "{radii.md}",
      '&[data-orientation="vertical"]': { flexDirection: "column" },
    },
    item: {
      ...button,
      flexShrink: 0,
      minWidth: 0,
      paddingInline: "12px",
      lineHeight: "20px",
      borderRadius: 0,
      boxShadow: "none",
      bg: "transparent",
      "&:first-child": {
        borderStartStartRadius: "{radii.md}",
        borderEndStartRadius: "{radii.md}",
      },
      "&:last-child": {
        borderStartEndRadius: "{radii.md}",
        borderEndEndRadius: "{radii.md}",
      },
      "&:not(:first-child)": { borderInlineStartWidth: 0 },
      "&:focus-visible": { zIndex: 10 },
      '&[aria-pressed="true"]': {
        bg: "highlight",
        color: "accentForeground",
      },
    },
  },
  variants: { size: size("item") },
  defaultVariants,
} satisfies Recipe
