import type { Recipe } from "@destyler-ui/system"

export const stepsRecipe = {
  slots: [
    "primitiveRoot",
    "prevTrigger",
    "nextTrigger",
    "root",
    "list",
    "description",
    "actions",
    "item",
    "status",
  ],
  base: {
    root: {
      minWidth: 0,
      color: "{colors.foreground}",
      fontFamily: "{fonts.body}",
    },
    primitiveRoot: { minWidth: 0 },
    list: {
      display: "grid",
      gap: "{spacing.2}",
      marginBlock: "0 {spacing.3}",
      paddingInlineStart: "1.75rem",
    },
    item: {
      padding: "{spacing.1} {spacing.2}",
      overflowWrap: "anywhere",
      "&[data-current]": {
        fontWeight: "{fontWeights.bold}",
        borderInlineStart: "2px solid {colors.primary}",
      },
      "&[data-complete]::marker": {
        color: "{colors.primary}",
        fontWeight: "{fontWeights.bold}",
      },
    },
    description: {
      margin: "{spacing.1} 0 0",
      color: "{colors.secondary}",
      fontWeight: "{fontWeights.normal}",
      fontSize: "{fontSizes.sm}",
    },
    actions: { display: "flex", flexWrap: "wrap", gap: "{spacing.2}" },
    prevTrigger: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "{sizes.control.md}",
      border: "1px solid {colors.outlineButtonBorder}",
      borderRadius: "{radii.lg}",
      boxShadow: "none",
      backgroundColor: "{colors.outlineButtonSurface}",
      color: "{colors.foreground}",
      paddingInline: "{spacing.3}",
      font: "inherit",
      cursor: "pointer",
      overflowWrap: "anywhere",
      _focusVisible: {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "{colors.ring}",
        boxShadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
      },
      _disabled: { opacity: "{opacity.disabled}", cursor: "not-allowed" },
      borderColor: "{colors.outlineButtonBorder}",
      gap: "6px",
      padding: "0 10px",
      fontSize: "{fontSizes.md}",
      fontWeight: "medium",
      lineHeight: "20px",
      whiteSpace: "nowrap",
      "&[aria-expanded=true]": {
        backgroundColor: "{colors.outlineButtonExpanded}",
        color: "{colors.foreground}",
      },
      shadow: "none",
      "@media (hover: hover)": {
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          backgroundColor: "{colors.highlight}",
        },
        _hover: {
          backgroundColor: "{colors.outlineButtonHover}",
          color: "{colors.foreground}",
        },
      },
    },
    nextTrigger: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "{sizes.control.md}",
      border: "1px solid transparent",
      borderRadius: "{radii.lg}",
      boxShadow: "none",
      backgroundColor: "{colors.primary}",
      color: "{colors.onPrimary}",
      paddingInline: "{spacing.3}",
      font: "inherit",
      cursor: "pointer",
      overflowWrap: "anywhere",
      _focusVisible: {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "{colors.ring}",
        boxShadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
      },
      _disabled: { opacity: "{opacity.disabled}", cursor: "not-allowed" },
      borderColor: "transparent",
      gap: "6px",
      padding: "0 10px",
      fontSize: "{fontSizes.md}",
      fontWeight: "medium",
      lineHeight: "20px",
      whiteSpace: "nowrap",
      "&[aria-expanded=true]": {
        backgroundColor: "{colors.outlineButtonExpanded}",
        color: "{colors.foreground}",
      },
      shadow: "none",
      "@media (hover: hover)": {
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          backgroundColor: "{colors.highlight}",
        },
        _hover: {
          backgroundColor:
            "color-mix(in oklch,{colors.primary} 80%,transparent)",
          color: "{colors.onPrimary}",
        },
      },
    },
    status: {
      color: "{colors.foreground}",
      fontWeight: "{fontWeights.medium}",
      "&:not(:empty)": { marginBlockStart: "{spacing.2}" },
    },
  },
  variants: {
    size: {
      sm: {
        root: { fontSize: "{fontSizes.sm}" },
        prevTrigger: {
          minHeight: "{sizes.control.sm}",
          height: "{sizes.control.sm}",
          fontSize: "0.8rem",
        },
        nextTrigger: {
          minHeight: "{sizes.control.sm}",
          height: "{sizes.control.sm}",
          fontSize: "0.8rem",
        },
      },
      md: {
        root: { fontSize: "{fontSizes.md}" },
        prevTrigger: {
          minHeight: "{sizes.control.md}",
          height: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
        },
        nextTrigger: {
          minHeight: "{sizes.control.md}",
          height: "{sizes.control.md}",
          fontSize: "{fontSizes.md}",
        },
      },
      lg: {
        root: { fontSize: "{fontSizes.lg}" },
        prevTrigger: {
          minHeight: "{sizes.control.lg}",
          height: "{sizes.control.lg}",
          fontSize: "{fontSizes.md}",
        },
        nextTrigger: {
          minHeight: "{sizes.control.lg}",
          height: "{sizes.control.lg}",
          fontSize: "{fontSizes.md}",
        },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
