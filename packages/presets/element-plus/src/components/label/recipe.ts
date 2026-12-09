import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: form-item.scss. */
export const labelRecipe = {
  slots: ["root"],
  base: {
    root: {
      display: "flex",
      alignItems: "center",
      gap: "sm",
      userSelect: "none",
      fontFamily: "{fonts.body}",
      lineHeight: "22px",
      color: "text",
      fontWeight: "normal",
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          fontSize: "sm",
        },
      },
      md: {
        root: {
          fontSize: "md",
        },
      },
      lg: {
        root: {
          fontSize: "md",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
