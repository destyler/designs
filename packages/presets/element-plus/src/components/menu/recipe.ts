import type { Recipe } from "@destyler-ui/system"
import { iconMask } from "../../shared/icons"

/** Theme Chalk: dropdown.scss, dropdown-menu.scss, dropdown-item.scss. */
export const menuRecipe = {
  slots: ["trigger", "positioner", "content", "item", "root"],
  base: {
    root: {
      position: "relative",
      display: "inline-block",
      maxInlineSize: "100%",
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
    trigger: {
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
      maxInlineSize: "100%",
      padding: "8px 15px",
      fontSize: "md",
      lineHeight: 1,
      whiteSpace: "nowrap",
      paddingInlineEnd: "8px",
      "& > span[aria-hidden=true]": {
        fontSize: 0,
        lineHeight: 0,
        display: "grid",
        placeItems: "center",
        width: "16px",
        height: "16px",
        "&::after": {
          content: '""',
          display: "block",
          width: "16px",
          height: "16px",
          backgroundColor: "currentColor",
          maskImage: iconMask("ArrowDown"),
          maskSize: "contain",
          maskRepeat: "no-repeat",
          maskPosition: "center",
        },
      },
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
    positioner: {
      zIndex: "{zIndex.modal}",
    },
    content: {
      "&[data-state=open]": {
        animation: "rd-element-zoom-in 300ms cubic-bezier(.23,1,.32,1)",
        _reducedMotion: { animation: "none" },
      },
      "&[data-state=closed]:not([hidden])": {
        animation: "rd-element-zoom-out 300ms cubic-bezier(.23,1,.32,1)",
        _reducedMotion: { animation: "none" },
      },
      _reducedMotion: { animation: "none" },
      boxSizing: "border-box",
      minInlineSize: "min(8rem, 85vw)",
      maxInlineSize: "min(24rem, 90vw)",
      maxBlockSize: "var(--available-height,calc(100dvh - 2rem))",
      overflowX: "hidden",
      overflowY: "auto",
      transformOrigin: "var(--transform-origin,top)",
      zIndex: "{zIndex.modal}",
      padding: "5px 0",
      inlineSize: "var(--reference-width)",
      border: "1px solid {colors.hairline}",
      borderRadius: "{radii.md}",
      bg: "popover",
      color: "text",
      boxShadow: "{shadows.overlay}",
      fontFamily: "{fonts.body}",
    },
    item: {
      display: "flex",
      alignItems: "center",
      height: "36px",
      minHeight: "36px",
      padding: "0 16px",
      fontSize: "md",
      lineHeight: "36px",
      color: "text",
      cursor: "pointer",
      borderRadius: 0,
      outline: "none",
      _highlighted: {
        bg: "primarySoft",
        color: "primary",
      },
      _selected: {
        color: "primary",
        fontWeight: "bold",
      },
      _disabled: {
        color: "placeholder",
        cursor: "not-allowed",
      },
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          fontSize: "{fontSizes.sm}",
        },
        trigger: {
          minHeight: "{sizes.control.sm}",
          height: "{sizes.control.sm}",
          fontSize: "sm",
          paddingInline: "11px",
        },
        item: {
          minHeight: "{sizes.control.sm}",
        },
      },
      md: {
        root: {
          fontSize: "{fontSizes.md}",
        },
        trigger: {
          height: "{sizes.control.md}",
          minHeight: "{sizes.control.md}",
          fontSize: "md",
          paddingInline: "15px",
        },
      },
      lg: {
        root: {
          fontSize: "{fontSizes.lg}",
        },
        trigger: {
          minHeight: "{sizes.control.lg}",
          height: "{sizes.control.lg}",
          fontSize: "md",
          paddingInline: "19px",
        },
        item: {
          minHeight: "{sizes.control.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
