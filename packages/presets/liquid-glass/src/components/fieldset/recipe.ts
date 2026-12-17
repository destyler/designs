import type { Recipe } from "@destyler-ui/system"

export const fieldsetRecipe = {
  slots: ["root", "legend", "description"],
  base: {
    root: {
      minInlineSize: "0",
      display: "flex",
      flexDirection: "column",
      gap: "16px",
      border: "1px solid {colors.glassEdge}",
      m: "0",
      color: "{colors.foreground}",
      fontFamily: "{fonts.body}",
      p: "0",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      shadow: "{shadows.glassControl}",
      rounded: "{radii.panel}",
      bg: "{colors.glassFrame}",
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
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
    legend: {
      fontWeight: "620",
      marginBlockEnd: "6px",
      px: "0",
      overflowWrap: "anywhere",
      letterSpacing: "-.015em",
    },
    description: {
      textStyle: "helper",
      m: "0",
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          p: "0",
        },
        legend: {
          fontSize: "{fontSizes.sm}",
        },
      },
      md: {
        root: {
          p: "0",
        },
        legend: {
          fontSize: "{fontSizes.lg}",
        },
      },
      lg: {
        root: {
          p: "0",
        },
        legend: {
          fontSize: "{fontSizes.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
