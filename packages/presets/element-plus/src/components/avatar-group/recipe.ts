import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: avatar-group.scss, avatar.scss, badge.scss. */
export const avatarGroupRecipe = {
  slots: ["root", "count"],
  base: {
    root: {
      display: "inline-flex",
      alignItems: "center",
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
    count: {
      position: "relative",
      display: "flex",
      flexShrink: 0,
      alignItems: "center",
      justifyContent: "center",
      marginInlineStart: "-8px",
      fontSize: "md",
      bg: "disabledText",
      color: "white",
      border: "1px solid {colors.borderExtraLight}",
      borderRadius: "50%",
      boxShadow: "none",
    },
  },
  variants: {
    size: {
      sm: {
        count: {
          width: "{sizes.avatar.sm}",
          height: "{sizes.avatar.sm}",
          fontSize: "md",
        },
      },
      md: {
        count: {
          width: "{sizes.avatar.md}",
          height: "{sizes.avatar.md}",
        },
      },
      lg: {
        count: {
          width: "{sizes.avatar.lg}",
          height: "{sizes.avatar.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
