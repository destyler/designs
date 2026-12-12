import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: avatar.scss. */
export const avatarRecipe = {
  slots: ["root", "image", "fallback", "dot"],
  base: {
    root: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      boxSizing: "border-box",
      position: "relative",
      userSelect: "none",
      aspectRatio: "1",
      overflow: "hidden",
      "&:has(.rd-avatar-dot)": { overflow: "visible" },
      flexShrink: 0,
      verticalAlign: "middle",
      fontFamily: "{fonts.body}",
      "&.rd-avatar-group-item": {
        border: "1px solid {colors.borderExtraLight}",
        "&:not(:first-child)": { marginInlineStart: "-8px" },
      },
      "&::after": {
        content: '""',
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
      },
      color: "white",
      bg: "disabledText",
      borderRadius: "50%",
    },
    image: {
      aspectRatio: "1",
      inlineSize: "100%",
      blockSize: "100%",
      objectFit: "cover",
      borderRadius: "50%",
    },
    dot: {
      position: "absolute",
      right: 0,
      bottom: 0,
      zIndex: 10,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      userSelect: "none",
      bg: "danger",
      border: "1px solid {colors.white}",
      boxShadow: "none",
      borderRadius: "50%",
    },
    fallback: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      inlineSize: "100%",
      blockSize: "100%",
      minInlineSize: 0,
      maxInlineSize: "100%",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      fontSize: "md",
      bg: "disabledText",
      color: "white",
      fontWeight: "normal",
      borderRadius: "50%",
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          inlineSize: "{sizes.avatar.sm}",
          fontSize: "md",
        },
        dot: {
          width: "8px",
          height: "8px",
        },
        fallback: {
          fontSize: "md",
        },
      },
      md: {
        root: {
          inlineSize: "{sizes.avatar.md}",
          fontSize: "md",
        },
        dot: {
          width: "10px",
          height: "10px",
        },
      },
      lg: {
        root: {
          inlineSize: "{sizes.avatar.lg}",
          fontSize: "md",
        },
        dot: {
          width: "12px",
          height: "12px",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
