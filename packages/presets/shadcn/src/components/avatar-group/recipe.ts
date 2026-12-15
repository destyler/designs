import type { Recipe } from "@destyler-ui/system"

export const avatarGroupRecipe = {
  slots: ["root", "count", "positioner", "content", "arrow", "arrowTip"],
  base: {
    root: {
      display: "flex",
      alignItems: "center",
      fontFamily: "{fonts.body}",
      "& > .rd-avatar-group-overflow": { display: "contents" },
    },
    count: {
      position: "relative",
      "&:is(button)": {
        boxSizing: "border-box",
        padding: 0,
        fontFamily: "inherit",
        fontWeight: "normal",
        cursor: "pointer",
        _focusVisible: {
          outline: "2px solid {colors.ring}",
          outlineOffset: "2px",
        },
      },
      display: "flex",
      flexShrink: 0,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: "50%",
      bg: "mutedSurface",
      color: "secondary",
      boxShadow: "0 0 0 2px {colors.surface}",
      marginInlineStart: "-8px",
      fontSize: "md",
    },
    positioner: {
      zIndex: "{zIndex.modal}",
      "&:has(> [data-part=content][hidden]) > [data-part=arrow]": {
        display: "none",
      },
    },
    content: {
      boxSizing: "border-box",
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: "4px",
      maxInlineSize: "min(calc(100vw - 16px), var(--available-width, 100vw))",
      padding: "6px 10px",
      bg: "foreground",
      color: "surface",
      borderRadius: "{radii.md}",
    },
    arrow: {
      "--arrow-size": "8px",
      "--arrow-background": "{colors.foreground}",
      pointerEvents: "none",
    },
    arrowTip: { backgroundColor: "{colors.foreground}" },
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
        count: { width: "{sizes.avatar.md}", height: "{sizes.avatar.md}" },
      },
      lg: {
        count: { width: "{sizes.avatar.lg}", height: "{sizes.avatar.lg}" },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
