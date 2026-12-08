import type { Recipe } from "@destyler-ui/system"
import { iconMask } from "../../shared/icons"

/** Theme Chalk: autocomplete.scss, select-dropdown.scss, input.scss. */
export const comboboxRecipe = {
  slots: [
    "root",
    "label",
    "control",
    "input",
    "clearTrigger",
    "trigger",
    "positioner",
    "content",
    "item",
    "itemText",
    "itemIndicator",
    "empty",
    "description",
  ],
  base: {
    root: {
      display: "grid",
      gap: "sm",
      fontFamily: "{fonts.body}",
      minWidth: 0,
      color: "foreground",
    },
    label: {
      lineHeight: "24px",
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
      alignItems: "center",
      gap: "6px",
      boxSizing: "border-box",
      width: "100%",
      minWidth: 0,
      border: 0,
      borderRadius: "{radii.md}",
      color: "text",
      bg: "controlSurface",
      boxShadow: "0 0 0 1px {colors.input} inset",
      outline: "none",
      font: "inherit",
      paddingInline: "11px",
      transition: "box-shadow 200ms ease",
      _reducedMotion: { transition: "none" },
      "@media (hover: hover)": {
        _hover: {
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
      _disabled: {
        cursor: "not-allowed",
        color: "disabledText",
        bg: "disabledBg",
        borderColor: "disabledBorder",
        boxShadow: "0 0 0 1px {colors.disabledBorder} inset",
      },
      "&::placeholder": {
        color: "placeholder",
      },
      padding: 0,
      _focusWithin: {
        boxShadow: "0 0 0 1px {colors.primary} inset",
      },
    },
    input: {
      boxSizing: "border-box",
      flex: "1 1 auto",
      minWidth: 0,
      paddingInline: "11px",
      _disabled: {
        opacity: "disabled",
        cursor: "not-allowed",
      },
      border: 0,
      bg: "transparent",
      color: "text",
      boxShadow: "none",
      outline: "none",
      _focusVisible: {
        outline: "none",
      },
    },
    clearTrigger: {
      cursor: "pointer",
      _disabled: {
        opacity: "disabled",
        cursor: "not-allowed",
      },
      display: "grid",
      placeItems: "center",
      padding: 0,
      "& > span": {
        display: "none",
      },
      "&::after": {
        content: '""',
        display: "block",
        width: "16px",
        height: "16px",
        backgroundColor: "currentColor",
        maskImage: iconMask("Close"),
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      },
      border: 0,
      bg: "transparent",
      color: "placeholder",
      _focusVisible: {
        outline: "2px solid {colors.primaryLight5}",
        outlineOffset: "1px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
    },
    trigger: {
      transition: "transform 300ms",
      _reducedMotion: { transition: "none" },
      cursor: "pointer",
      _disabled: {
        opacity: "disabled",
        cursor: "not-allowed",
      },
      display: "grid",
      placeItems: "center",
      padding: 0,
      "& > span": {
        display: "none",
      },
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
      border: 0,
      bg: "transparent",
      color: "placeholder",
      _focusVisible: {
        outline: "2px solid {colors.primaryLight5}",
        outlineOffset: "1px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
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
      zIndex: "dropdown",
      boxSizing: "border-box",
      maxHeight: "274px",
      position: "relative",
      transformOrigin: "var(--transform-origin,top)",
      overflowY: "auto",
      overscrollBehavior: "contain",
      padding: "6px 0",
      _empty: {
        padding: 0,
      },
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
      height: "34px",
      minHeight: "34px",
      padding: "0 32px 0 20px",
      fontSize: "md",
      lineHeight: "34px",
      color: "text",
      cursor: "pointer",
      borderRadius: 0,
      outline: "none",
      _highlighted: {
        bg: "highlight",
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
    itemIndicator: {
      position: "absolute",
      insetInlineEnd: "8px",
      color: "primary",
    },
    empty: {
      padding: "8px 10px",
      margin: 0,
      fontSize: "sm",
      lineHeight: 1.5,
      color: "secondary",
    },
    description: {
      margin: 0,
      textAlign: "center",
      "@media (min-width: 640px)": {
        textAlign: "start",
      },
      fontSize: "sm",
      lineHeight: 1.5,
      color: "secondary",
    },
  },
  variants: {
    size: {
      sm: {
        input: {
          minH: "{sizes.control.sm}",
          fontSize: "lg",
          height: "{sizes.control.sm}",
          lineHeight: "24px",
          "@media (min-width:768px)": {
            fontSize: "md",
            lineHeight: "20px",
          },
          paddingInline: "7px",
        },
        trigger: {
          minW: "24px",
        },
        clearTrigger: {
          minW: "24px",
        },
      },
      md: {
        input: {
          minH: "{sizes.control.md}",
          fontSize: "lg",
          height: "{sizes.control.md}",
          lineHeight: "24px",
          "@media (min-width:768px)": {
            fontSize: "md",
            lineHeight: "20px",
          },
          paddingInline: "11px",
        },
        trigger: {
          minW: "24px",
        },
        clearTrigger: {
          minW: "24px",
        },
      },
      lg: {
        input: {
          minH: "{sizes.control.lg}",
          fontSize: "lg",
          height: "{sizes.control.lg}",
          lineHeight: "24px",
          "@media (min-width:768px)": {
            fontSize: "md",
            lineHeight: "20px",
          },
          paddingInline: "15px",
        },
        trigger: {
          minW: "24px",
        },
        clearTrigger: {
          minW: "24px",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
