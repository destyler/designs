import type { Recipe } from "@destyler-ui/system"

export const avatarGroupRecipe = {
  slots: ["root", "count"],
  base: {
    root: {
      display: "inline-flex",
      alignItems: "center",
      fontFamily: "{fonts.body}",
    },
    count: {
      position: "relative",
      display: "flex",
      flexShrink: 0,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: "50%",
      bg: "highlight",
      color: "secondary",
      boxShadow: "0 0 0 2px {colors.surface}",
      marginInlineStart: "-8px",
      fontSize: "md",
    },
  },
  variants: {
    size: {
      sm: {
        count: {
          width: "{sizes.avatar.sm}",
          height: "{sizes.avatar.sm}",
          fontSize: "sm",
        },
      },
      md: {
        count: { width: "{sizes.avatar.md}", height: "{sizes.avatar.md}" },
      },
      lg: {
        count: { width: "{sizes.avatar.lg}", height: "{sizes.avatar.lg}" },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
