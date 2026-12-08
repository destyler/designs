import type { Recipe } from "@destyler-ui/system"
import { iconMask } from "../../shared/icons"

/** Theme Chalk: collapse.scss, collapse-item.scss. */
export const collapseRecipe = {
  slots: [
    "root",
    "item",
    "itemTrigger",
    "itemIndicator",
    "itemContent",
    "heading",
  ],
  base: {
    root: {
      minWidth: 0,
      fontFamily: "{fonts.body}",
      color: "foreground",
      borderTop: "1px solid {colors.hairline}",
      borderBottom: "1px solid {colors.hairline}",
    },
    item: {
      borderBottom: "1px solid {colors.hairline}",
      "&:last-child": {
        borderBottom: 0,
      },
    },
    heading: {
      margin: 0,
    },
    itemTrigger: {
      transition:
        "color 100ms, background-color 100ms, border-color 100ms, box-shadow 100ms",
      _reducedMotion: { transition: "none" },
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "space-between",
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
      width: "100%",
      gap: "6px",
      padding: 0,
      lineHeight: 1,
      textAlign: "start",
      height: "48px",
      border: 0,
      borderRadius: "{radii.md}",
      bg: "surface",
      color: "foreground",
      fontFamily: "{fonts.body}",
      fontWeight: "medium",
      fontSize: "md",
      whiteSpace: "nowrap",
      boxShadow: "none",
      outline: "none",
      "@media (hover: hover)": {
        _hover: {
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
      _open: {
        borderBottom: 0,
      },
    },
    itemIndicator: {
      transition: "transform 300ms",
      _reducedMotion: { transition: "none" },
      flexShrink: 0,
      "&[data-state=open]": {
        transform: "rotate(180deg)",
      },
      width: "16px",
      height: "16px",
      fontSize: 0,
      display: "grid",
      placeItems: "center",
      lineHeight: 0,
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
      color: "foreground",
    },
    itemContent: {
      boxSizing: "border-box",
      "&[data-state=open]": {
        animation: "rd-element-collapse-in 300ms ease-in-out",
        _reducedMotion: { animation: "none" },
      },
      "&[data-state=closed]:not([hidden])": {
        animation: "rd-element-collapse-out 300ms ease-in-out",
        _reducedMotion: { animation: "none" },
      },
      _reducedMotion: { animation: "none" },
      padding: "0 0 25px",
      overflowWrap: "anywhere",
      color: "foreground",
      fontSize: "13px",
      lineHeight: 1.769,
    },
  },
  variants: {
    size: {
      sm: {
        itemTrigger: {
          minHeight: "48px",
          fontSize: "md",
          height: "48px",
          padding: 0,
        },
        itemContent: {
          fontSize: "{fontSizes.sm}",
        },
      },
      md: {
        itemTrigger: {
          fontSize: "md",
          height: "48px",
          minHeight: "48px",
          padding: 0,
        },
        itemContent: {
          fontSize: "{fontSizes.md}",
        },
      },
      lg: {
        itemTrigger: {
          minHeight: "48px",
          fontSize: "md",
          height: "48px",
          padding: 0,
        },
        itemContent: {
          fontSize: "{fontSizes.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
