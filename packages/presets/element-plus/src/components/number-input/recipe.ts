import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: input-number.scss, input.scss. */
export const numberInputRecipe = {
  slots: [
    "root",
    "label",
    "control",
    "decrementTrigger",
    "input",
    "incrementTrigger",
    "description",
    "error",
  ],
  base: {
    root: {
      display: "grid",
      gap: "sm",
      minWidth: 0,
      fontFamily: "{fonts.body}",
      gridTemplateColumns: "minmax(0,1fr)",
      color: "foreground",
    },
    label: {
      fontSize: "md",
      fontWeight: "normal",
      lineHeight: "24px",
      color: "text",
      _invalid: {
        color: "destructive",
      },
      _disabled: {
        color: "disabledText",
      },
    },
    control: {
      display: "flex",
      alignItems: "stretch",
      gap: 0,
      flexWrap: "nowrap",
      minWidth: 0,
      boxSizing: "border-box",
      width: "100%",
      border: 0,
      borderRadius: "{radii.md}",
      color: "text",
      bg: "controlSurface",
      boxShadow: "0 0 0 1px {colors.input} inset",
      outline: "none",
      font: "inherit",
      paddingInline: "11px",
      transition: "box-shadow 200ms ease",
      _reducedMotion: { transition: "none" },
      "@media (hover: hover)": {
        _hover: {
          boxShadow: "0 0 0 1px {colors.inputHover} inset",
        },
      },
      _focus: {
        boxShadow: "0 0 0 1px {colors.primary} inset",
      },
      _focusVisible: {
        boxShadow: "0 0 0 1px {colors.primary} inset",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
      _invalid: {
        boxShadow: "0 0 0 1px {colors.destructive} inset",
        _focusVisible: {
          boxShadow: "0 0 0 1px {colors.destructive} inset",
        },
      },
      _disabled: {
        cursor: "not-allowed",
        color: "disabledText",
        bg: "disabledBg",
        borderColor: "disabledBorder",
        boxShadow: "0 0 0 1px {colors.disabledBorder} inset",
      },
      "&::placeholder": {
        color: "placeholder",
      },
      padding: 0,
      _focusWithin: {
        boxShadow: "0 0 0 1px {colors.primary} inset",
      },
    },
    input: {
      boxSizing: "border-box",
      flex: "1 1 5ch",
      minWidth: 0,
      paddingInline: "10px",
      _disabled: {
        opacity: "disabled",
        cursor: "not-allowed",
      },
      lineHeight: "20px",
      border: 0,
      bg: "transparent",
      color: "text",
      textAlign: "center",
      boxShadow: "none",
      outline: "none",
      _focusVisible: {
        outline: "none",
      },
      _invalid: {
        color: "destructive",
      },
    },
    decrementTrigger: {
      transition:
        "color 100ms, background-color 100ms, border-color 100ms, box-shadow 100ms",
      _reducedMotion: { transition: "none" },
      boxSizing: "border-box",
      cursor: "pointer",
      _disabled: {
        cursor: "not-allowed",
        color: "disabledText",
        bg: "disabledBg",
        borderColor: "disabledBorder",
      },
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "6px",
      height: "{sizes.control.md}",
      border: 0,
      borderRadius: "0",
      bg: "mutedSurface",
      color: "text",
      fontFamily: "{fonts.body}",
      fontWeight: "medium",
      fontSize: "md",
      lineHeight: 1,
      padding: "0",
      whiteSpace: "nowrap",
      boxShadow: "none",
      outline: "none",
      "@media (hover: hover)": {
        _hover: {
          bg: "mutedSurface",
          color: "primary",
        },
      },
      _active: {
        bg: "primarySoft",
        borderColor: "primary",
        color: "primary",
      },
      _focusVisible: {
        outline: "2px solid {colors.primaryLight5}",
        outlineOffset: "1px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
      borderInlineStart: "0",
      borderInlineEnd: "1px solid {colors.input}",
    },
    incrementTrigger: {
      transition:
        "color 100ms, background-color 100ms, border-color 100ms, box-shadow 100ms",
      _reducedMotion: { transition: "none" },
      boxSizing: "border-box",
      cursor: "pointer",
      _disabled: {
        cursor: "not-allowed",
        color: "disabledText",
        bg: "disabledBg",
        borderColor: "disabledBorder",
      },
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "6px",
      height: "{sizes.control.md}",
      border: 0,
      borderRadius: "0",
      bg: "mutedSurface",
      color: "text",
      fontFamily: "{fonts.body}",
      fontWeight: "medium",
      fontSize: "md",
      lineHeight: 1,
      padding: "0",
      whiteSpace: "nowrap",
      boxShadow: "none",
      outline: "none",
      "@media (hover: hover)": {
        _hover: {
          bg: "mutedSurface",
          color: "primary",
        },
      },
      _active: {
        bg: "primarySoft",
        borderColor: "primary",
        color: "primary",
      },
      _focusVisible: {
        outline: "2px solid {colors.primaryLight5}",
        outlineOffset: "1px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
      borderInlineStart: "1px solid {colors.input}",
      borderInlineEnd: "0",
    },
    description: {
      margin: 0,
      textAlign: "start",
      "@media (min-width: 640px)": {
        textAlign: "start",
      },
      fontSize: "sm",
      lineHeight: 1.5,
      color: "secondary",
    },
    error: {
      marginBlockStart: "4px",
      fontSize: "sm",
      lineHeight: 1.5,
      color: "destructive",
      margin: 0,
    },
  },
  variants: {
    size: {
      sm: {
        input: {
          minH: "{sizes.control.sm}",
          fontSize: "sm",
          height: "{sizes.control.sm}",
        },
        decrementTrigger: {
          minW: "control.sm",
          height: "{sizes.control.sm}",
          minH: "{sizes.control.sm}",
          w: "control.sm",
        },
        incrementTrigger: {
          minW: "control.sm",
          height: "{sizes.control.sm}",
          minH: "{sizes.control.sm}",
          w: "control.sm",
        },
      },
      md: {
        input: {
          minH: "{sizes.control.md}",
          fontSize: "md",
          height: "{sizes.control.md}",
        },
        decrementTrigger: {
          minW: "control.md",
          height: "{sizes.control.md}",
          minH: "{sizes.control.md}",
          w: "control.md",
        },
        incrementTrigger: {
          minW: "control.md",
          height: "{sizes.control.md}",
          minH: "{sizes.control.md}",
          w: "control.md",
        },
      },
      lg: {
        input: {
          minH: "{sizes.control.lg}",
          fontSize: "lg",
          height: "{sizes.control.lg}",
        },
        decrementTrigger: {
          minW: "control.lg",
          height: "{sizes.control.lg}",
          minH: "{sizes.control.lg}",
          w: "control.lg",
        },
        incrementTrigger: {
          minW: "control.lg",
          height: "{sizes.control.lg}",
          minH: "{sizes.control.lg}",
          w: "control.lg",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
