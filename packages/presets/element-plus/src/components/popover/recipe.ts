import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: popover.scss, popper.scss. */
export const popoverRecipe = {
  slots: [
    "trigger",
    "positioner",
    "content",
    "arrow",
    "arrowTip",
    "title",
    "description",
    "closeTrigger",
    "body",
  ],
  base: {
    trigger: {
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
        cursor: "not-allowed",
        color: "disabledText",
        bg: "disabledBg",
        borderColor: "disabledBorder",
      },
      padding: "8px 15px",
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
    positioner: {
      zIndex: "{zIndex.modal}",
      "&:has(> [data-part=content][hidden]) > [data-part=arrow]": {
        display: "none",
      },
      "&:has(> [data-part=content][data-state=open]) > [data-part=arrow]": {
        animation: "rd-element-fade-in 300ms cubic-bezier(.55,0,.1,1)",
        _reducedMotion: { animation: "none" },
      },
      "&:has(> [data-part=content][data-state=closed]:not([hidden])) > [data-part=arrow]":
        {
          animation: "rd-element-fade-out 300ms cubic-bezier(.55,0,.1,1)",
          _reducedMotion: { animation: "none" },
        },
    },
    // Kit adds half the layout arrow height to gutter. A 16px non-interactive
    // positioner arrow gives Theme Chalk's 12px gap with the existing 4px gutter.
    // The visible rotated square remains exactly 10px, centered on the seam.
    arrow: {
      "--arrow-size": "16px",
      "--arrow-background": "{colors.popover}",
      pointerEvents: "none",
      zIndex: 1,
    },
    arrowTip: {
      boxSizing: "border-box",
      backgroundColor: "{colors.popover}",
      width: "10px !important",
      height: "10px !important",
      top: "3px !important",
      left: "3px !important",
      borderTop: "1px solid {colors.hairline}",
      borderLeft: "1px solid {colors.hairline}",
      borderTopLeftRadius: "2px",
    },
    content: {
      "&[data-state=open]": {
        animation: "rd-element-fade-in 300ms cubic-bezier(.55,0,.1,1)",
        _reducedMotion: { animation: "none" },
      },
      "&[data-state=closed]:not([hidden])": {
        animation: "rd-element-fade-out 300ms cubic-bezier(.55,0,.1,1)",
        _reducedMotion: { animation: "none" },
      },
      _reducedMotion: { animation: "none" },
      boxSizing: "border-box",
      fontFamily: "{fonts.body}",
      overflowWrap: "break-word",
      zIndex: "{zIndex.modal}",
      transformOrigin: "var(--transform-origin,top)",
      maxBlockSize: "min(26rem, var(--available-height, calc(100vh - 2rem)))",
      overflow: "auto",
      display: "flex",
      flexDirection: "column",
      gap: 0,
      lineHeight: 1.4,
      fontSize: "14px",
      border: "1px solid {colors.hairline}",
      borderRadius: "{radii.md}",
      bg: "popover",
      color: "text",
      boxShadow: "{shadows.overlay}",
      padding: "12px",
    },
    title: {
      fontSize: "16px",
      lineHeight: 1,
      margin: "0 0 12px",
      color: "foreground",
      fontWeight: "normal",
    },
    description: {
      fontSize: "14px",
      lineHeight: 1.4,
      margin: 0,
      color: "text",
    },
    closeTrigger: {
      alignSelf: "flex-start",
      marginBlockStart: "12px",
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
    body: {
      marginBlock: 0,
      minInlineSize: 0,
      "&:empty": {
        display: "none",
      },
    },
  },
  variants: {
    size: {
      sm: {
        trigger: {
          minBlockSize: "{sizes.control.sm}",
          fontSize: "sm",
          height: "{sizes.control.sm}",
          minHeight: "{sizes.control.sm}",
          paddingInline: "11px",
        },
        closeTrigger: {
          minBlockSize: "{sizes.control.sm}",
          fontSize: "sm",
          height: "{sizes.control.sm}",
          minHeight: "{sizes.control.sm}",
          paddingInline: "11px",
        },
        content: {
          padding: "12px",
          fontSize: "14px",
          inlineSize:
            "min(150px, max(0px, var(--available-width, calc(100vw - 2rem))))",
        },
      },
      md: {
        trigger: {
          minBlockSize: "{sizes.control.md}",
          fontSize: "md",
          height: "{sizes.control.md}",
          minHeight: "{sizes.control.md}",
          paddingInline: "15px",
        },
        closeTrigger: {
          minBlockSize: "{sizes.control.md}",
          fontSize: "md",
          height: "{sizes.control.md}",
          minHeight: "{sizes.control.md}",
          paddingInline: "15px",
        },
        content: {
          padding: "12px",
          fontSize: "14px",
          inlineSize:
            "min(150px, max(0px, var(--available-width, calc(100vw - 2rem))))",
        },
      },
      lg: {
        trigger: {
          minBlockSize: "{sizes.control.lg}",
          fontSize: "md",
          height: "{sizes.control.lg}",
          minHeight: "{sizes.control.lg}",
          paddingInline: "19px",
        },
        closeTrigger: {
          minBlockSize: "{sizes.control.lg}",
          fontSize: "md",
          height: "{sizes.control.lg}",
          minHeight: "{sizes.control.lg}",
          paddingInline: "19px",
        },
        content: {
          padding: "12px",
          fontSize: "14px",
          inlineSize:
            "min(24rem, max(0px, var(--available-width, calc(100vw - 2rem))))",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
