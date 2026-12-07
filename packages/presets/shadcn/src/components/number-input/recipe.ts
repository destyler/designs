import type { Recipe } from "@destyler-ui/system"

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
      color: "foreground",
    },
    label: { fontWeight: "medium" },
    control: {
      display: "flex",
      alignItems: "stretch",
      gap: 0,
      flexWrap: "nowrap",
    },
    input: {
      boxSizing: "border-box",
      flex: "1 1 5ch",
      minWidth: 0,
      paddingInline: "10px",
      font: "inherit",
      border: "1px solid {colors.input}",
      borderInlineWidth: 0,
      borderRadius: 0,
      bg: "controlSurface",
      color: "foreground",
      _focusVisible: {
        outline: "3px solid {colors.primary}",
        outlineOffset: "2px",
      },
      _disabled: { opacity: "disabled", cursor: "not-allowed" },
    },
    decrementTrigger: {
      boxSizing: "border-box",
      border: "1px solid {colors.input}",
      borderStartStartRadius: "{radii.md}",
      borderEndStartRadius: "{radii.md}",
      bg: "controlSurface",
      color: "foreground",
      font: "inherit",
      cursor: "pointer",
      _disabled: { opacity: "disabled", cursor: "not-allowed" },
      _focusVisible: {
        outline: "3px solid {colors.primary}",
        outlineOffset: "2px",
      },
    },
    incrementTrigger: {
      boxSizing: "border-box",
      border: "1px solid {colors.input}",
      borderStartEndRadius: "{radii.md}",
      borderEndEndRadius: "{radii.md}",
      bg: "controlSurface",
      color: "foreground",
      font: "inherit",
      cursor: "pointer",
      _disabled: { opacity: "disabled", cursor: "not-allowed" },
      _focusVisible: {
        outline: "3px solid {colors.primary}",
        outlineOffset: "2px",
      },
    },
    description: {
      textStyle: "helper",
      margin: "-8px 0 0",
      textAlign: "center",
      "@media (min-width: 640px)": { textAlign: "start" },
    },
    error: {
      textStyle: "helper",
      color: "destructive",
      marginBlockStart: "4px",
    },
  },
  variants: {
    size: {
      sm: {
        input: { minH: "control.sm", fontSize: "sm" },
        decrementTrigger: { minW: "control.sm" },
        incrementTrigger: { minW: "control.sm" },
      },
      md: {
        input: { minH: "control.md", fontSize: "md" },
        decrementTrigger: { minW: "control.md" },
        incrementTrigger: { minW: "control.md" },
      },
      lg: {
        input: { minH: "control.lg", fontSize: "lg" },
        decrementTrigger: { minW: "control.lg" },
        incrementTrigger: { minW: "control.lg" },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
