import type { Recipe } from "@destyler-ui/system"

export const collapseRecipe = {
  slots: [
    "root",
    "item",
    "itemTrigger",
    "itemIndicator",
    "itemContent",
    "heading",
  ],
  base: {
    root: {
      minW: "0",
      color: "{colors.foreground}",
      fontFamily: "{fonts.body}",
    },
    item: {
      borderBottom: "1px solid {colors.hairline}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      border: "1px solid {colors.glassEdge}",
      shadow: "{shadows.glassControl}",
      rounded: "{radii.panel}",
      bg: "{colors.glassFrame}",
      "&:last-child": {
        borderBottom: "0",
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
    heading: {
      m: "0",
    },
    itemTrigger: {
      boxSizing: "border-box",
      display: "flex",
      alignItems: "flex-start",
      justifyContent: "space-between",
      minH: "{sizes.control.md}",
      border: "1px solid transparent",
      rounded: "{radii.control}",
      shadow: "none",
      bg: "{colors.glassFrame}",
      color: "{colors.foreground}",
      px: "{spacing.3}",
      font: "inherit",
      cursor: "pointer",
      overflowWrap: "anywhere",
      w: "100%",
      gap: "normal",
      p: "10px 0",
      transitionProperty: "all",
      transitionDuration: "150ms",
      lineHeight: "20px",
      fontWeight: "{fontWeights.medium}",
      textAlign: "start",
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        borderColor: "{colors.ring}",
        shadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: {
          outline: "2px solid Highlight",
          shadow: "none",
          outlineColor: "Highlight",
        },
      },
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
      },
      "@media (hover: hover)": {
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.highlight}",
        },
        "&:not([data-disabled],:disabled):hover": {
          textDecoration: "underline",
          bg: "transparent",
        },
      },
    },
    itemIndicator: {
      flexShrink: "0",
      color: "{colors.secondary}",
      w: "16px",
      h: "16px",
      fontSize: "0",
      display: "grid",
      placeItems: "center",
      lineHeight: "0",
      "&[data-state=open]": {
        transform: "rotate(180deg)",
      },
      "&::after": {
        content: '""',
        display: "block",
        w: "16px",
        h: "16px",
        bg: "currentColor",
        maskImage:
          'url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E")',
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      },
    },
    itemContent: {
      p: "0 0 10px",
      overflowWrap: "anywhere",
      overflow: "hidden",
      "&[data-state=open]": {
        animation: "rd-liquid-glass-accordion-down 200ms ease-out",
        _reducedMotion: {
          animation: "none",
        },
      },
      "&[data-state=closed]:not([hidden])": {
        animation: "rd-liquid-glass-accordion-up 200ms ease-out",
        _reducedMotion: {
          animation: "none",
        },
      },
    },
  },
  variants: {
    size: {
      sm: {
        itemTrigger: {
          minH: "{sizes.control.sm}",
          fontSize: "{fontSizes.sm}",
        },
        itemContent: {
          fontSize: "{fontSizes.sm}",
        },
      },
      md: {
        itemTrigger: {
          fontSize: "{fontSizes.md}",
        },
        itemContent: {
          fontSize: "{fontSizes.md}",
        },
      },
      lg: {
        itemTrigger: {
          minH: "{sizes.control.lg}",
          fontSize: "{fontSizes.lg}",
        },
        itemContent: {
          fontSize: "{fontSizes.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
