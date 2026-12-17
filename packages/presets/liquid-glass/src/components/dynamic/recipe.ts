import type { Recipe } from "@destyler-ui/system"

export const dynamicRecipe = {
  slots: [
    "root",
    "label",
    "control",
    "item",
    "itemPreview",
    "itemText",
    "itemDeleteTrigger",
    "input",
    "clearTrigger",
    "addTrigger",
    "count",
    "hint",
    "error",
  ],
  base: {
    root: {
      display: "grid",
      minW: "0",
      gap: "{spacing.sm}",
      fontFamily: "{fonts.body}",
      color: "{colors.foreground}",
    },
    label: {
      fontWeight: "{fontWeights.medium}",
      lineHeight: "1",
      userSelect: "none",
      overflowWrap: "anywhere",
    },
    control: {
      display: "flex",
      flexWrap: "wrap",
      gap: "4px",
      alignItems: "center",
      minW: "0",
      boxSizing: "border-box",
      p: "{spacing.xs}",
      border: "1px solid {colors.hairline}",
      rounded: "{radii.lg}",
      bg: "{colors.controlSurface}",
      padding: "4px 8px",
      "&:focus-within": {
        borderColor: "{colors.ring}",
        shadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: {
          outline: "2px solid Highlight",
          shadow: "none",
        },
      },
    },
    item: {
      maxInlineSize: "100%",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      border: "1px solid {colors.glassEdge}",
      shadow: "{shadows.glassControl}",
      bg: "{colors.glassSelected}",
      rounded: "{radii.control}",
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
    itemPreview: {
      display: "flex",
      alignItems: "center",
      gap: "4px",
      maxInlineSize: "100%",
      paddingInlineStart: "6px",
      border: "0",
      rounded: "{radii.sm}",
      bg: "{colors.mutedSurface}",
      fontWeight: "{fontWeights.medium}",
      fontSize: "{fontSizes.sm}",
      "&[data-highlighted]": {
        outline: "2px solid {colors.primary}",
        outlineOffset: "0",
        _forcedColors: {
          outlineColor: "Highlight",
        },
      },
    },
    itemText: {
      minW: "0",
      overflowWrap: "anywhere",
    },
    itemDeleteTrigger: {
      minW: "24px",
      minH: "24px",
      border: "1px solid transparent",
      rounded: "{radii.sm}",
      bg: "transparent",
      color: "inherit",
      font: "inherit",
      cursor: "pointer",
      borderRadius: "999px",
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
        "&:hover": {
          borderColor: "{colors.outline}",
        },
      },
      "&:hover": {
        bg: "{colors.glassSelected}",
      },
    },
    input: {
      flex: "1 1 8rem",
      inlineSize: "8rem",
      minW: "0",
      maxW: "100%",
      p: "4px 6px",
      border: "1px solid {colors.glassEdge}",
      bg: "transparent",
      color: "{colors.foreground}",
      font: "inherit",
      outline: "none",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      shadow: "{shadows.glassControl}",
      rounded: "{radii.control}",
      backgroundColor: "{colors.controlSurface}",
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        shadow: "none",
        outlineOffset: "2px",
        _forcedColors: {
          outlineColor: "Highlight",
        },
      },
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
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
      "&:is([data-invalid],[aria-invalid=true])": {
        borderColor: "{colors.destructive}",
      },
      "&:is([aria-expanded=true],[data-state=open])": {
        bg: "{colors.controlHover}",
      },
      "@media (hover: hover)": {
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.controlHover}",
        },
      },
    },
    clearTrigger: {
      minW: "24px",
      minH: "24px",
      border: "1px solid transparent",
      rounded: "{radii.sm}",
      bg: "transparent",
      color: "inherit",
      font: "inherit",
      cursor: "pointer",
      borderRadius: "999px",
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
        "&:hover": {
          borderColor: "{colors.outline}",
        },
      },
      "&:hover": {
        bg: "{colors.glassSelected}",
      },
    },
    addTrigger: {
      minW: "24px",
      minH: "24px",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.sm}",
      bg: "transparent",
      color: "{colors.foreground}",
      font: "inherit",
      cursor: "pointer",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      shadow: "{shadows.glassControl}",
      borderRadius: "{radii.control}",
      backgroundColor: "{colors.controlSurface}",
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
        "&:hover": {
          borderColor: "{colors.outline}",
        },
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.controlHover}",
        },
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
      "&:is([data-invalid],[aria-invalid=true])": {
        borderColor: "{colors.destructive}",
      },
      "&:is([aria-expanded=true],[data-state=open])": {
        bg: "{colors.controlHover}",
      },
    },
    count: {
      m: "0",
      color: "{colors.secondary}",
      fontSize: "{fontSizes.md}",
      lineHeight: "{lineHeights.normal}",
      overflowWrap: "anywhere",
    },
    hint: {
      m: "0",
      color: "{colors.secondary}",
      fontSize: "{fontSizes.md}",
      lineHeight: "{lineHeights.normal}",
      overflowWrap: "anywhere",
    },
    error: {
      m: "0",
      color: "{colors.secondary}",
      fontSize: "{fontSizes.md}",
      lineHeight: "{lineHeights.normal}",
      overflowWrap: "anywhere",
      "&:not(:empty)": {
        color: "{colors.foreground}",
        fontWeight: "{fontWeights.semibold}",
      },
      "&:empty": {
        position: "absolute",
      },
    },
  },
  variants: {
    size: {
      sm: {
        control: {
          minH: "{sizes.control.sm}",
          fontSize: "{fontSizes.sm}",
        },
        itemPreview: {
          minH: "21px",
          fontSize: "{fontSizes.sm}",
        },
        input: {
          minH: "24px",
          fontSize: "{fontSizes.sm}",
        },
      },
      md: {
        control: {
          minH: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
        },
        itemPreview: {
          minH: "21px",
          fontSize: "{fontSizes.sm}",
        },
        input: {
          minH: "24px",
          fontSize: "{fontSizes.md}",
        },
      },
      lg: {
        control: {
          minH: "{sizes.control.lg}",
          fontSize: "{fontSizes.lg}",
        },
        itemPreview: {
          minH: "21px",
          fontSize: "{fontSizes.sm}",
        },
        input: {
          minH: "24px",
          fontSize: "{fontSizes.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
