import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: form.scss, form-item.scss (adapted design patterns). */
export const fieldsetRecipe = {
  slots: ["root", "legend", "description"],
  base: {
    root: {
      minInlineSize: 0,
      display: "flex",
      flexDirection: "column",
      gap: "18px",
      margin: 0,
      fontFamily: "{fonts.body}",
      padding: "16px",
      color: "foreground",
      border: "1px solid {colors.hairline}",
      borderRadius: "{radii.md}",
    },
    legend: {
      marginBlockEnd: "6px",
      paddingInline: 0,
      overflowWrap: "anywhere",
      fontSize: "md",
      fontWeight: "medium",
      lineHeight: "24px",
      color: "foreground",
      _invalid: {
        color: "destructive",
      },
      _disabled: {
        color: "disabledText",
      },
    },
    description: {
      margin: 0,
      fontSize: "sm",
      lineHeight: 1.5,
      color: "secondary",
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          padding: "12px",
        },
        legend: {
          fontSize: "sm",
        },
      },
      md: {
        root: {
          padding: "16px",
        },
        legend: {
          fontSize: "md",
        },
      },
      lg: {
        root: {
          padding: "20px",
          gap: "22px",
        },
        legend: {
          fontSize: "lg",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
