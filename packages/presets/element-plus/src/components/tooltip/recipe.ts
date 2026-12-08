import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: tooltip.scss, popper.scss. */
export const tooltipRecipe = {
  slots: ["root", "trigger", "positioner", "content"],
  base: {
    root: {
      display: "inline-block",
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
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
      "&::after": {
        content: '""',
        position: "absolute",
        width: "10px",
        height: "10px",
        left: "50%",
        top: "-4px",
        transform: "translateX(-50%) rotate(45deg)",
        pointerEvents: "none",
        bg: "tooltipSurface",
      },
      '&[data-placement^="top"]::after': {
        top: "auto",
        bottom: "-4px",
      },
      '&[data-placement^="left"]::after': {
        left: "auto",
        right: "-4px",
        top: "50%",
        transform: "translateY(-50%) rotate(45deg)",
      },
      '&[data-placement^="right"]::after': {
        left: "-4px",
        top: "50%",
        transform: "translateY(-50%) rotate(45deg)",
      },
      bg: "tooltipSurface",
      color: "tooltipText",
      border: "1px solid {colors.tooltipSurface}",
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
          height: "{sizes.control.sm}",
          minHeight: "{sizes.control.sm}",
          paddingInline: "11px",
        },
        content: {
          fontSize: "{fontSizes.sm}",
          padding: "4px 8px",
          maxInlineSize:
            "min(16rem, calc(100vw - 1rem), var(--available-width, 100vw))",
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
        content: {
          fontSize: "{fontSizes.sm}",
          padding: "6px 12px",
          maxInlineSize:
            "min(20rem, calc(100vw - 1rem), var(--available-width, 100vw))",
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
        content: {
          fontSize: "{fontSizes.md}",
          padding: "8px 16px",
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
