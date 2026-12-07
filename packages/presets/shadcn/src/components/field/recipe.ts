import type { Recipe } from "@destyler-ui/system"
import {
  label,
  helper,
  focus,
  disabled,
  control,
  grid,
  size,
  defaultVariants,
} from "../../shared/form.js"

export const fieldRecipe = {
  slots: ["root", "label", "input", "description", "error"],
  base: {
    root: grid,
    label,
    input: {
      ...control,
      width: "100%",
      lineHeight: "20px",
      padding: "4px 12px",
      transitionProperty: "color,box-shadow",
      transitionDuration: "150ms",
      outline: "none",
      _invalid: {
        borderColor: "destructive",
        _focusVisible: { boxShadow: "0 0 0 3px {colors.invalidRing}" },
      },
    },
    description: helper,
    error: { ...helper, color: "foreground", fontWeight: "medium" },
  },
  variants: {
    size: {
      ...size("input"),
      md: {
        input: {
          minHeight: "{sizes.control.md}",
          height: "{sizes.control.md}",
          fontSize: "lg",
          lineHeight: "24px",
          "@media (min-width: 768px)": { fontSize: "md", lineHeight: "20px" },
        },
      },
    },
  },
  defaultVariants,
} satisfies Recipe
