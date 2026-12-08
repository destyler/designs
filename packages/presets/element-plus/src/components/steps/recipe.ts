import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: steps.scss, step.scss. */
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
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
    primitiveRoot: {
      minWidth: 0,
    },
    list: {
      display: "grid",
      gap: "{spacing.2}",
      marginBlock: "0 {spacing.3}",
      paddingInlineStart: "1.75rem",
    },
    item: {
      transition: "color 150ms ease-out",
      _reducedMotion: { transition: "none" },
      padding: "{spacing.1} {spacing.2}",
      overflowWrap: "anywhere",
      color: "secondary",
      "&[data-current]": {
        color: "primary",
        fontWeight: "bold",
      },
      "&[data-complete]::marker": {
        color: "success",
      },
    },
    description: {
      margin: 0,
      fontSize: "sm",
      lineHeight: 1.5,
      color: "secondary",
    },
    actions: {
      display: "flex",
      flexWrap: "wrap",
      gap: "{spacing.2}",
    },
    prevTrigger: {
      transition:
        "color 100ms, background-color 100ms, border-color 100ms, box-shadow 100ms",
      _reducedMotion: { transition: "none" },
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "{sizes.control.md}",
      paddingInline: "{spacing.3}",
      cursor: "pointer",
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
      fontFamily: "{fonts.body}",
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
    nextTrigger: {
      transition:
        "color 100ms, background-color 100ms, border-color 100ms, box-shadow 100ms",
      _reducedMotion: { transition: "none" },
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "{sizes.control.md}",
      paddingInline: "{spacing.3}",
      cursor: "pointer",
      overflowWrap: "anywhere",
      _disabled: {
        bg: "primaryLight5",
        borderColor: "primaryLight5",
        color: "onPrimary",
        cursor: "not-allowed",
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
    status: {
      "&:not(:empty)": {
        marginBlockStart: "{spacing.2}",
      },
      fontSize: "sm",
      lineHeight: 1.5,
      color: "text",
      margin: 0,
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          fontSize: "{fontSizes.sm}",
        },
        prevTrigger: {
          minHeight: "{sizes.control.sm}",
          height: "{sizes.control.sm}",
          fontSize: "sm",
          paddingInline: "11px",
        },
        nextTrigger: {
          minHeight: "{sizes.control.sm}",
          height: "{sizes.control.sm}",
          fontSize: "sm",
          paddingInline: "11px",
        },
      },
      md: {
        root: {
          fontSize: "{fontSizes.md}",
        },
        prevTrigger: {
          minHeight: "{sizes.control.md}",
          height: "{sizes.control.md}",
          fontSize: "md",
          paddingInline: "15px",
        },
        nextTrigger: {
          minHeight: "{sizes.control.md}",
          height: "{sizes.control.md}",
          fontSize: "md",
          paddingInline: "15px",
        },
      },
      lg: {
        root: {
          fontSize: "{fontSizes.lg}",
        },
        prevTrigger: {
          minHeight: "{sizes.control.lg}",
          height: "{sizes.control.lg}",
          fontSize: "md",
          paddingInline: "19px",
        },
        nextTrigger: {
          minHeight: "{sizes.control.lg}",
          height: "{sizes.control.lg}",
          fontSize: "md",
          paddingInline: "19px",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
