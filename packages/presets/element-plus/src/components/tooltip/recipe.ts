import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: tooltip.scss, popper.scss. */
export const tooltipRecipe = {
  slots: ["root", "trigger", "positioner", "content", "arrow", "arrowTip"],
  base: {
    root: {
      maxInlineSize: "100%",
      display: "inline-block",
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
    trigger: {
      overflowWrap: "anywhere",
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
      whiteSpace: "normal",
      cursor: "pointer",
      _disabled: {
        cursor: "not-allowed",
        color: "disabledText",
        bg: "disabledBg",
        borderColor: "disabledBorder",
      },
      padding: "8px 15px",
      height: "auto",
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
    // Theme Chalk's visible 10px diamond leaves a 12px trigger-to-panel gap.
    // Kit computes gutter (4px) plus half the 16px layout arrow.
    arrow: {
      "--arrow-size": "16px",
      "--arrow-background": "{colors.foreground}",
      pointerEvents: "none",
      zIndex: 1,
    },
    arrowTip: {
      backgroundColor: "{colors.foreground}",
      width: "10px !important",
      height: "10px !important",
      top: "3px !important",
      left: "3px !important",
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
      overflowWrap: "anywhere",
      zIndex: "{zIndex.modal}",
      transformOrigin: "var(--transform-origin,top)",
      lineHeight: "20px",
      width: "fit-content",
      display: "inline-flex",
      alignItems: "center",
      gap: "6px",
      position: "relative",
      bg: "foreground",
      color: "surface",
      border: "1px solid {colors.foreground}",
      borderRadius: "{radii.md}",
      padding: "5px 11px",
      fontSize: "sm",
    },
  },
  variants: {
    size: {
      sm: {
        trigger: {
          minBlockSize: "{sizes.control.sm}",
          fontSize: "sm",
          height: "auto",
          minHeight: "{sizes.control.sm}",
          paddingBlock: "4px",
          paddingInline: "11px",
        },
        content: {
          fontSize: "{fontSizes.sm}",
          padding: "5px 11px",
          maxInlineSize:
            "min(16rem, calc(100vw - 1rem), var(--available-width, 100vw))",
        },
      },
      md: {
        trigger: {
          minBlockSize: "{sizes.control.md}",
          fontSize: "md",
          height: "auto",
          minHeight: "{sizes.control.md}",
          paddingInline: "15px",
        },
        content: {
          fontSize: "{fontSizes.sm}",
          padding: "5px 11px",
          maxInlineSize:
            "min(20rem, calc(100vw - 1rem), var(--available-width, 100vw))",
        },
      },
      lg: {
        trigger: {
          minBlockSize: "{sizes.control.lg}",
          fontSize: "md",
          height: "auto",
          minHeight: "{sizes.control.lg}",
          paddingInline: "19px",
        },
        content: {
          fontSize: "{fontSizes.sm}",
          padding: "5px 11px",
          maxInlineSize:
            "min(24rem, calc(100vw - 1rem), var(--available-width, 100vw))",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
