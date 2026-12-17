import type { Recipe } from "@destyler-ui/system"

export const toggleGroupRecipe = {
  slots: ["root", "item"],
  base: {
    root: {
      display: "flex",
      flexWrap: "wrap",
      gap: "0",
      alignItems: "center",
      minW: "0",
      w: "fit-content",
      rounded: "999px",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      border: "1px solid {colors.glassEdge}",
      shadow: "{shadows.glassControl}",
      bg: "{colors.glassWell}",
      '&[data-orientation="vertical"]': {
        flexDirection: "column",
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
    item: {
      boxSizing: "border-box",
      minW: "0",
      maxW: "100%",
      border: "1px solid {colors.input}",
      rounded: "{radii.md}",
      shadow: "{shadows.control}",
      bg: "transparent",
      color: "{colors.foreground}",
      font: "inherit",
      px: "{spacing.md}",
      display: "inline-flex",
      justifyContent: "center",
      alignItems: "center",
      fontWeight: "{fontWeights.medium}",
      cursor: "pointer",
      overflowWrap: "anywhere",
      flexShrink: "0",
      paddingInline: "8px",
      lineHeight: "20px",
      borderRadius: "999px",
      boxShadow: "none",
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
      "&:is([data-invalid],[aria-invalid=true])": {
        borderColor: "{colors.destructive}",
      },
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
      },
      "&:first-child": {
        borderStartStartRadius: "{radii.lg}",
        borderEndStartRadius: "{radii.lg}",
      },
      "&:last-child": {
        borderStartEndRadius: "{radii.lg}",
        borderEndEndRadius: "{radii.lg}",
      },
      "&:not(:first-child)": {
        borderInlineStartWidth: "0",
      },
      _focusVisible: {
        zIndex: "10",
      },
      '&[aria-pressed="true"]': {
        bg: "{colors.mutedSurface}",
        color: "{colors.foreground}",
      },
      "@media (hover: hover)": {
        "&:hover": {
          bg: "{colors.highlight}",
        },
      },
      "&[data-highlighted]": {
        bg: "{colors.glassSelected}",
        color: "{colors.foreground}",
        borderColor: "{colors.glassEdge}",
        _forcedColors: {
          bg: "Highlight",
          color: "HighlightText",
          borderColor: "Highlight",
        },
      },
      "&:is([data-selected],[aria-selected=true])": {
        bg: "{colors.glassSelected}",
        color: "{colors.foreground}",
        borderColor: "{colors.glassEdge}",
        shadow: "{shadows.glassControl}",
        _forcedColors: {
          bg: "Highlight",
          color: "HighlightText",
          borderColor: "Highlight",
        },
      },
      "&:is([aria-current=page],[aria-selected=true],[data-selected],[data-current],[data-active])":
        {
          bg: "{colors.glassSelected}",
          color: "{colors.foreground}",
          borderColor: "{colors.glassEdge}",
          _forcedColors: {
            bg: "Highlight",
            color: "HighlightText",
            borderColor: "Highlight",
          },
        },
      '&[data-state="on"]': {
        bg: "{colors.glassSelected}",
        color: "{colors.foreground}",
        borderColor: "{colors.glassEdge}",
        _forcedColors: {
          bg: "Highlight",
          color: "HighlightText",
          borderColor: "Highlight",
        },
      },
    },
  },
  variants: {
    size: {
      sm: {
        item: {
          minH: "{sizes.control.sm}",
          fontSize: "0.8rem",
          h: "{sizes.control.sm}",
        },
      },
      md: {
        item: {
          minH: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.md}",
        },
      },
      lg: {
        item: {
          minH: "{sizes.control.lg}",
          fontSize: "{fontSizes.md}",
          h: "{sizes.control.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
