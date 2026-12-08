import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: statistic.scss, button.scss (adapted design patterns). */
export const timerRecipe = {
  slots: ["root", "area", "control", "actionTrigger", "resetTrigger"],
  base: {
    root: {
      display: "grid",
      justifyItems: "start",
      gap: "{spacing.md}",
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
    area: {
      maxInlineSize: "100%",
      fontVariantNumeric: "tabular-nums",
      overflowWrap: "anywhere",
      fontWeight: "medium",
      color: "foreground",
    },
    control: {
      display: "flex",
      flexWrap: "wrap",
      gap: "{spacing.sm}",
    },
    actionTrigger: {
      transition:
        "color 100ms, background-color 100ms, border-color 100ms, box-shadow 100ms",
      _reducedMotion: { transition: "none" },
      boxSizing: "border-box",
      display: "inline-flex",
      flexShrink: 0,
      alignItems: "center",
      justifyContent: "center",
      gap: "6px",
      minWidth: 0,
      maxWidth: "100%",
      minH: "control.md",
      paddingInline: "16px",
      paddingBlock: "8px",
      fontFamily: "{fonts.body}",
      fontSize: "md",
      lineHeight: 1,
      whiteSpace: "nowrap",
      cursor: "pointer",
      _disabled: {
        bg: "primaryLight5",
        borderColor: "primaryLight5",
        color: "onPrimary",
        cursor: "not-allowed",
      },
      padding: "8px 15px",
      height: "{sizes.control.md}",
      border: "1px solid {colors.input}",
      borderRadius: "{radii.md}",
      bg: "primary",
      color: "onPrimary",
      fontWeight: "medium",
      boxShadow: "none",
      outline: "none",
      "@media (hover: hover)": {
        _hover: {
          bg: "primaryHover",
          borderColor: "primaryHover",
          color: "onPrimary",
        },
      },
      _active: {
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
    resetTrigger: {
      transition:
        "color 100ms, background-color 100ms, border-color 100ms, box-shadow 100ms",
      _reducedMotion: { transition: "none" },
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minWidth: 0,
      maxWidth: "100%",
      paddingInline: "{spacing.md}",
      paddingBlock: "{spacing.xs}",
      cursor: "pointer",
      fontFamily: "{fonts.body}",
      overflowWrap: "anywhere",
      _disabled: {
        cursor: "not-allowed",
        color: "disabledText",
        bg: "disabledBg",
        borderColor: "disabledBorder",
      },
      gap: "6px",
      padding: "8px 15px",
      fontSize: "md",
      lineHeight: 1,
      whiteSpace: "nowrap",
      height: "{sizes.control.md}",
      border: "1px solid {colors.input}",
      borderRadius: "{radii.md}",
      bg: "controlSurface",
      color: "text",
      fontWeight: "medium",
      boxShadow: "none",
      outline: "none",
      "@media (hover: hover)": {
        _hover: {
          bg: "primarySoft",
          borderColor: "primaryBorder",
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
    },
  },
  variants: {
    size: {
      sm: {
        area: {
          fontSize: "1rem",
        },
        actionTrigger: {
          minBlockSize: "{sizes.control.sm}",
          fontSize: "sm",
          minHeight: "{sizes.control.sm}",
          height: "{sizes.control.sm}",
          paddingInline: "11px",
        },
        resetTrigger: {
          minBlockSize: "{sizes.control.sm}",
          fontSize: "sm",
          minHeight: "{sizes.control.sm}",
          height: "{sizes.control.sm}",
          paddingInline: "11px",
        },
      },
      md: {
        area: {
          fontSize: "1.25rem",
        },
        actionTrigger: {
          minBlockSize: "{sizes.control.md}",
          fontSize: "md",
          minHeight: "{sizes.control.md}",
          height: "{sizes.control.md}",
          paddingInline: "15px",
        },
        resetTrigger: {
          minBlockSize: "{sizes.control.md}",
          fontSize: "md",
          minHeight: "{sizes.control.md}",
          height: "{sizes.control.md}",
          paddingInline: "15px",
        },
      },
      lg: {
        area: {
          fontSize: "1.5rem",
        },
        actionTrigger: {
          minBlockSize: "{sizes.control.lg}",
          fontSize: "md",
          minHeight: "{sizes.control.lg}",
          height: "{sizes.control.lg}",
          paddingInline: "19px",
        },
        resetTrigger: {
          minBlockSize: "{sizes.control.lg}",
          fontSize: "md",
          minHeight: "{sizes.control.lg}",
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
