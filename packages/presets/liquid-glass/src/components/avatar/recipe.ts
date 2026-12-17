import type { Recipe } from "@destyler-ui/system"

export const avatarRecipe = {
  slots: ["root", "image", "fallback", "dot"],
  base: {
    root: {
      display: "flex",
      position: "relative",
      userSelect: "none",
      aspectRatio: "1",
      overflow: "visible",
      flexShrink: "0",
      verticalAlign: "middle",
      rounded: "{radii.panel}",
      fontFamily: "{fonts.body}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      border: "1px solid {colors.glassEdge}",
      shadow: "{shadows.glassControl}",
      bg: "{colors.glassFrame}",
      "&.rd-avatar-group-item": {
        shadow: "0 0 0 2px {colors.surface}",
      },
      "&.rd-avatar-group-item:not(:first-child)": {
        marginInlineStart: "-8px",
      },
      "&::after": {
        content: '""',
        position: "absolute",
        inset: "0",
        rounded: "50%",
        border: "1px solid {colors.hairline}",
        pointerEvents: "none",
        mixBlendMode: "{effects.avatarBlend}",
      },
      _forcedColors: {
        backgroundImage: "none",
        bg: "Canvas",
        color: "CanvasText",
        borderColor: "ButtonText",
        shadow: "none",
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
      },
    },
    image: {
      aspectRatio: "1",
      inlineSize: "100%",
      blockSize: "100%",
      objectFit: "cover",
      rounded: "50%",
    },
    dot: {
      position: "absolute",
      right: "0",
      bottom: "0",
      zIndex: "10",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      rounded: "50%",
      bg: "{colors.primary}",
      shadow: "{shadows.glassKnob}",
      userSelect: "none",
      _forcedColors: {
        outline: "1px solid CanvasText",
      },
    },
    fallback: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      inlineSize: "100%",
      blockSize: "100%",
      rounded: "{radii.control}",
      bg: "{colors.mutedSurface}",
      color: "{colors.secondary}",
      minInlineSize: "0",
      maxInlineSize: "100%",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      fontWeight: "{fontWeights.normal}",
      fontSize: "{fontSizes.md}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      border: "1px solid {colors.glassEdge}",
      shadow: "{shadows.glassControl}",
      backgroundColor: "{colors.glassSelected}",
      _forcedColors: {
        backgroundImage: "none",
        bg: "Canvas",
        color: "CanvasText",
        borderColor: "ButtonText",
        shadow: "none",
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
      },
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          inlineSize: "{sizes.avatar.sm}",
          fontSize: "{fontSizes.sm}",
        },
        dot: {
          w: "8px",
          h: "8px",
        },
        fallback: {
          fontSize: "{fontSizes.sm}",
        },
      },
      md: {
        root: {
          inlineSize: "{sizes.avatar.md}",
          fontSize: "{fontSizes.md}",
        },
        dot: {
          w: "10px",
          h: "10px",
        },
      },
      lg: {
        root: {
          inlineSize: "{sizes.avatar.lg}",
          fontSize: "{fontSizes.lg}",
        },
        dot: {
          w: "12px",
          h: "12px",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
