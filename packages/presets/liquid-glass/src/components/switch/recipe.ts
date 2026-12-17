import type { Recipe } from "@destyler-ui/system"

export const switchRecipe = {
  slots: ["root", "control", "thumb", "label", "description", "error"],
  base: {
    root: {
      display: "inline-flex",
      alignItems: "center",
      gap: "{spacing.sm}",
      fontFamily: "{fonts.body}",
      color: "{colors.foreground}",
      maxW: "100%",
      minW: "0",
      position: "relative",
      cursor: "pointer",
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
      },
      '&:has(input:focus-visible) [data-part="control"]': {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "{colors.ring}",
        shadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: {
          outline: "3px solid Highlight",
          outlineOffset: "3px",
          shadow: "none",
        },
      },
      '&[data-invalid] [data-part="control"]': {
        borderColor: "{colors.invalidBorder}",
        shadow: "0 0 0 3px {colors.invalidRing}",
        _forcedColors: {
          outline: "1px solid CanvasText",
          shadow: "none",
        },
      },
      '&:has(input[aria-invalid=true]) [data-part="control"]': {
        borderColor: "{colors.invalidBorder}",
        shadow: "0 0 0 3px {colors.invalidRing}",
        _forcedColors: {
          outline: "1px solid CanvasText",
          shadow: "none",
        },
      },
      '&[data-invalid]:has(input:focus-visible) [data-part="control"]': {
        borderColor: "{colors.invalidBorder}",
        shadow: "0 0 0 3px {colors.invalidRing}",
        _forcedColors: {
          outline: "2px solid Highlight",
          shadow: "none",
        },
      },
    },
    control: {
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      flex: "none",
      border: "1px solid {colors.glassEdge}",
      shadow: "{shadows.control}",
      rounded: "999px",
      px: "0",
      transitionProperty: "all",
      transitionDuration: "150ms",
      bg: "{colors.switchOff}",
      boxShadow: "{shadows.glassControl}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      _contrastMore: {
        bg: "{colors.zincOutline}",
      },
      _forcedColors: {
        transitionProperty: "none",
        backgroundImage: "none",
        bg: "Canvas",
        color: "CanvasText",
        borderColor: "ButtonText",
        shadow: "none",
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
      },
      '&[data-state="checked"]': {
        bg: "{colors.primary}",
        borderColor: "{colors.primary}",
      },
    },
    thumb: {
      flex: "none",
      rounded: "50%",
      pointerEvents: "none",
      transitionProperty: "transform",
      transitionDuration: "150ms",
      bg: "{colors.switchThumb}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      borderColor: "{colors.glassEdge}",
      shadow: "{shadows.glassKnob}",
      '&[data-state="checked"]': {
        bg: "{colors.switchThumbChecked}",
        transform:
          "translateX(calc(var(--rd-switch-track) - var(--rd-switch-thumb) - 2px))",
      },
      "&:dir(rtl)[data-state=checked]": {
        transform:
          "translateX(calc(var(--rd-switch-thumb) - var(--rd-switch-track) + 2px))",
      },
      _reducedMotion: {
        transition: "none",
      },
      _forcedColors: {
        forcedColorAdjust: "none",
        bg: "CanvasText",
        backgroundImage: "none",
        shadow: "none",
        '&[data-state="checked"]': {
          bg: "Highlight",
        },
      },
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        _forcedColors: {
          outlineColor: "Highlight",
        },
      },
    },
    label: {
      overflowWrap: "anywhere",
      fontWeight: "{fontWeights.medium}",
      lineHeight: "1",
      userSelect: "none",
      "&:is([data-invalid],[aria-invalid=true])": {
        color: "{colors.destructive}",
      },
    },
    description: {
      textStyle: "helper",
      m: "4px 0 0",
    },
    error: {
      textStyle: "helper",
      color: "{colors.destructive}",
      marginBlockStart: "4px",
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          minH: "0",
        },
        control: {
          w: "{sizes.switchTrack.sm}",
          h: "{sizes.switchHeight.sm}",
          "--rd-switch-track": "{sizes.switchTrack.sm}",
          "--rd-switch-thumb": "{sizes.switchThumb.sm}",
        },
        thumb: {
          w: "{sizes.switchThumb.sm}",
          h: "{sizes.switchThumb.sm}",
        },
        label: {
          fontSize: "{fontSizes.sm}",
        },
      },
      md: {
        root: {
          minH: "0",
        },
        control: {
          w: "{sizes.switchTrack.md}",
          h: "{sizes.switchHeight.md}",
          "--rd-switch-track": "{sizes.switchTrack.md}",
          "--rd-switch-thumb": "{sizes.switchThumb.md}",
        },
        thumb: {
          w: "{sizes.switchThumb.md}",
          h: "{sizes.switchThumb.md}",
        },
        label: {
          fontSize: "{fontSizes.md}",
        },
      },
      lg: {
        root: {
          minH: "0",
        },
        control: {
          w: "{sizes.switchTrack.lg}",
          h: "{sizes.switchHeight.lg}",
          "--rd-switch-track": "{sizes.switchTrack.lg}",
          "--rd-switch-thumb": "{sizes.switchThumb.lg}",
        },
        thumb: {
          w: "{sizes.switchThumb.lg}",
          h: "{sizes.switchThumb.lg}",
        },
        label: {
          fontSize: "{fontSizes.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
