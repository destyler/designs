import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: input.scss, button.scss (adapted design patterns). */
export const clipboardRecipe = {
  slots: ["root", "label", "control", "input", "copyTrigger", "status"],
  base: {
    root: {
      display: "grid",
      minWidth: 0,
      gap: "sm",
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
    label: {
      lineHeight: "24px",
      userSelect: "none",
      overflowWrap: "anywhere",
      fontSize: "md",
      fontWeight: "normal",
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
      flexWrap: "wrap",
      gap: "sm",
      alignItems: "center",
      minWidth: 0,
    },
    input: {
      boxSizing: "border-box",
      minWidth: 0,
      maxWidth: "100%",
      px: "md",
      _disabled: {
        cursor: "not-allowed",
        color: "disabledText",
        bg: "disabledBg",
        borderColor: "disabledBorder",
        boxShadow: "0 0 0 1px {colors.disabledBorder} inset",
      },
      flex: "1 1 12ch",
      paddingInline: "11px",
      width: "100%",
      border: 0,
      borderRadius: "{radii.md}",
      color: "text",
      bg: "controlSurface",
      boxShadow: "0 0 0 1px {colors.input} inset",
      outline: "none",
      font: "inherit",
      transition: "box-shadow 200ms ease",
      _reducedMotion: { transition: "none" },
      "@media (hover: hover)": {
        "&:hover:where(:not(:disabled,[data-disabled],[aria-disabled=true]))": {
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
      "&::placeholder": {
        color: "placeholder",
      },
    },
    copyTrigger: {
      transition:
        "color 100ms, background-color 100ms, border-color 100ms, box-shadow 100ms",
      _reducedMotion: { transition: "none" },
      boxSizing: "border-box",
      minWidth: 0,
      maxWidth: "100%",
      px: "md",
      _disabled: {
        bg: "primaryLight5",
        borderColor: "primaryLight5",
        color: "onPrimary",
        cursor: "not-allowed",
      },
      display: "inline-flex",
      justifyContent: "center",
      alignItems: "center",
      cursor: "pointer",
      overflowWrap: "anywhere",
      '&[aria-disabled="true"]': {
        cursor: "wait",
      },
      gap: "6px",
      padding: "8px 15px",
      fontSize: "md",
      lineHeight: 1,
      whiteSpace: "nowrap",
      height: "{sizes.control.md}",
      border: "1px solid {colors.input}",
      borderRadius: "{radii.md}",
      bg: "primary",
      color: "onPrimary",
      fontFamily: "{fonts.body}",
      fontWeight: "medium",
      boxShadow: "none",
      outline: "none",
      "@media (hover: hover)": {
        "&:hover:where(:not(:disabled,[data-disabled],[aria-disabled=true]))": {
          bg: "primaryHover",
          borderColor: "primaryHover",
          color: "onPrimary",
        },
      },
      "&:active:where(:not(:disabled,[data-disabled],[aria-disabled=true]))": {
        bg: "primaryActive",
        borderColor: "primaryActive",
        color: "onPrimary",
      },
      _focusVisible: {
        outline: "2px solid {colors.primaryLight5}",
        outlineOffset: "1px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
      borderColor: "primary",
    },
    status: {
      margin: 0,
      fontSize: "sm",
      lineHeight: 1.5,
      overflowWrap: "anywhere",
      color: "secondary",
    },
  },
  variants: {
    size: {
      sm: {
        input: {
          minHeight: "{sizes.control.sm}",
          fontSize: "sm",
          height: "{sizes.control.sm}",
          paddingInline: "7px",
        },
        copyTrigger: {
          minHeight: "{sizes.control.sm}",
          fontSize: "sm",
          height: "{sizes.control.sm}",
          paddingInline: "11px",
        },
      },
      md: {
        input: {
          minHeight: "{sizes.control.md}",
          fontSize: "md",
          height: "{sizes.control.md}",
          paddingInline: "11px",
        },
        copyTrigger: {
          minHeight: "{sizes.control.md}",
          fontSize: "md",
          height: "{sizes.control.md}",
          paddingInline: "15px",
        },
      },
      lg: {
        input: {
          minHeight: "{sizes.control.lg}",
          fontSize: "md",
          height: "{sizes.control.lg}",
          paddingInline: "15px",
        },
        copyTrigger: {
          minHeight: "{sizes.control.lg}",
          fontSize: "md",
          height: "{sizes.control.lg}",
          paddingInline: "19px",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
