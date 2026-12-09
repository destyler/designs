import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: card.scss, button.scss (adapted design patterns). */
export const signatureRecipe = {
  slots: [
    "root",
    "label",
    "hint",
    "control",
    "guide",
    "segment",
    "segmentPath",
    "actions",
    "status",
    "clearTrigger",
  ],
  base: {
    root: {
      display: "grid",
      gap: "{spacing.sm}",
      minInlineSize: 0,
      fontFamily: "{fonts.body}",
      color: "foreground",
      _disabled: {
        '& > [data-scope="signature"][data-part="label"]': {
          color: "disabledText",
        },
      },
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
    hint: {
      fontSize: "sm",
      lineHeight: 1.5,
      margin: 0,
      color: "secondary",
    },
    control: {
      position: "relative",
      boxSizing: "border-box",
      minInlineSize: 0,
      overflow: "hidden",
      cursor: "crosshair",
      "&[data-disabled]": {
        cursor: "not-allowed",
        touchAction: "auto !important",
        bg: "disabledBg",
        borderColor: "disabledBorder",
      },
      bg: "surface",
      color: "foreground",
      border: "1px solid {colors.input}",
      borderRadius: "4px",
    },
    guide: {
      position: "absolute",
      insetInline: "{spacing.md}",
      insetBlockEnd: "2rem",
      pointerEvents: "none",
      borderBlockEnd: "1px dashed {colors.hairline}",
    },
    segment: {
      pointerEvents: "none",
    },
    segmentPath: {
      color: "foreground",
    },
    actions: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "{spacing.sm}",
    },
    status: {
      fontSize: "sm",
      lineHeight: 1.5,
      margin: 0,
      color: "secondary",
    },
    clearTrigger: {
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
        "&:hover:where(:not(:disabled,[data-disabled],[aria-disabled=true]))": {
          bg: "primarySoft",
          borderColor: "primaryBorder",
          color: "primary",
        },
      },
      "&:active:where(:not(:disabled,[data-disabled],[aria-disabled=true]))": {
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
        root: {
          inlineSize: "min(24rem, 100%)",
        },
        control: {
          blockSize: "9rem",
        },
        clearTrigger: {
          minBlockSize: "{sizes.control.sm}",
          fontSize: "sm",
          minHeight: "{sizes.control.sm}",
          height: "{sizes.control.sm}",
          paddingInline: "11px",
        },
      },
      md: {
        root: {
          inlineSize: "min(32rem, 100%)",
        },
        control: {
          blockSize: "12rem",
        },
        clearTrigger: {
          minBlockSize: "{sizes.control.md}",
          fontSize: "md",
          minHeight: "{sizes.control.md}",
          height: "{sizes.control.md}",
          paddingInline: "15px",
        },
      },
      lg: {
        root: {
          inlineSize: "min(40rem, 100%)",
        },
        control: {
          blockSize: "15rem",
        },
        clearTrigger: {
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
