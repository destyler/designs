import type { Recipe } from "@destyler-ui/system"

export const avatarRecipe = {
  slots: ["root", "image", "fallback", "dot"],
  base: {
    root: {
      display: "flex",
      position: "relative",
      userSelect: "none",
      aspectRatio: "1",
      overflow: "hidden",
      flexShrink: 0,
      verticalAlign: "middle",
      borderRadius: "50%",
      fontFamily: "{fonts.body}",
      "&.rd-avatar-group-item": {
        boxShadow: "0 0 0 2px {colors.surface}",
        "&:not(:first-child)": { marginInlineStart: "-8px" },
      },
    },
    image: {
      aspectRatio: "1",
      inlineSize: "100%",
      blockSize: "100%",
      objectFit: "cover",
    },
    dot: {
      position: "absolute",
      right: 0,
      bottom: 0,
      zIndex: 10,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: "50%",
      backgroundColor: "{colors.primary}",
      boxShadow: "0 0 0 2px {colors.surface}",
      userSelect: "none",
      _forcedColors: { outline: "1px solid CanvasText" },
    },
    fallback: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      inlineSize: "100%",
      blockSize: "100%",
      borderRadius: "50%",
      bg: "highlight",
      color: "secondary",
      minInlineSize: 0,
      maxInlineSize: "100%",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      fontWeight: "normal",
    },
  },
  variants: {
    size: {
      sm: {
        root: { inlineSize: "{sizes.avatar.sm}", fontSize: "sm" },
        dot: { width: "8px", height: "8px" },
      },
      md: {
        root: { inlineSize: "{sizes.avatar.md}", fontSize: "md" },
        dot: { width: "10px", height: "10px" },
      },
      lg: {
        root: { inlineSize: "{sizes.avatar.lg}", fontSize: "lg" },
        dot: { width: "12px", height: "12px" },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
