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
      gridTemplateColumns: "minmax(0,1fr)",
      display: "grid",
      gap: "sm",
      fontFamily: "{fonts.body}",
      minWidth: 0,
      color: "foreground",
    },
    label: {
      overflowWrap: "anywhere",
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
      transition: "box-shadow 200ms cubic-bezier(.645,.045,.355,1)",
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
        color: "placeholder",
        WebkitTextFillColor: "{colors.placeholder}",
        opacity: 1,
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
      fontFamily: "{fonts.body}",
      "&::placeholder": { color: "placeholder" },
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
      width: "14px",
      height: "14px",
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
      "&[data-state=open]": { transform: "rotate(180deg)" },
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
      width: "14px",
      height: "14px",
      _focusVisible: {
        outline: "2px solid {colors.primaryLight5}",
        outlineOffset: "1px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
    },
    // Theme Chalk autocomplete uses a Popper arrow and a 12px gutter. Kit
    // already reserves 6px; keep the arrow outside the scrollable listbox.
    positioner: {
      maxInlineSize: "min(calc(100vw - 16px), var(--available-width,100vw))",
      boxSizing: "border-box",
      "&:has(> [data-placement^=bottom]:not([hidden]))": {
        paddingBlockStart: "6px",
        "&::before": {
          content: '""',
          position: "absolute",
          boxSizing: "border-box",
          width: "10px",
          height: "10px",
          insetBlockStart: "1px",
          left: "calc(50% - 5px)",
          transform: "rotate(45deg)",
          bg: "popover",
          borderTop: "1px solid {colors.hairline}",
          borderLeft: "1px solid {colors.hairline}",
          borderTopLeftRadius: "2px",
          pointerEvents: "none",
          zIndex: 1,
        },
      },
      "&:has(> [data-placement^=top]:not([hidden]))": {
        paddingBlockEnd: "6px",
        "&::before": {
          content: '""',
          position: "absolute",
          boxSizing: "border-box",
          width: "10px",
          height: "10px",
          insetBlockEnd: "1px",
          left: "calc(50% - 5px)",
          transform: "rotate(45deg)",
          bg: "popover",
          borderBottom: "1px solid {colors.hairline}",
          borderRight: "1px solid {colors.hairline}",
          borderBottomRightRadius: "2px",
          pointerEvents: "none",
          zIndex: 1,
        },
      },
      "&:has(> [data-state=open]:not([hidden]))::before": {
        animation: "rd-element-fade-in 300ms cubic-bezier(.23,1,.32,1)",
        _reducedMotion: { animation: "none" },
      },
      "&:has(> [data-state=closed]:not([hidden]))::before": {
        animation:
          "rd-element-fade-out 300ms cubic-bezier(.23,1,.32,1) forwards",
        _reducedMotion: { animation: "none" },
      },
    },
    content: {
      maxInlineSize: "min(calc(100vw - 16px), var(--available-width,100vw))",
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
      maxHeight:
        "max(0px, min(280px, calc(var(--available-height, 286px) - 6px)))",
      position: "relative",
      transformOrigin: "var(--transform-origin,top)",
      overflowY: "auto",
      overscrollBehavior: "contain",
      padding: "10px 0",
      _empty: {
        padding: 0,
        border: 0,
        boxShadow: "none",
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
      padding: "0 20px",
      fontSize: "md",
      lineHeight: "34px",
      color: "text",
      cursor: "pointer",
      borderRadius: 0,
      outline: "none",
      _highlighted: {
        bg: "highlight",
      },
      _selected: { color: "text" },
      _disabled: {
        color: "placeholder",
        cursor: "not-allowed",
        bg: "transparent",
      },
    },
    itemText: {
      minWidth: 0,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    // The official autocomplete suggestions have no selection check.
    itemIndicator: { display: "none" },
    // The accessible status is outside the listbox; give it the same
    // surface when no options are present, without a second empty border.
    empty: {
      boxSizing: "border-box",
      padding: "10px 20px",
      margin: 0,
      border: "1px solid {colors.hairline}",
      borderRadius: "{radii.md}",
      bg: "popover",
      boxShadow: "{shadows.overlay}",
      fontSize: "md",
      lineHeight: 1.5,
      color: "secondary",
      transformOrigin: "var(--transform-origin,top)",
      "&[data-state=open]": {
        animation: "rd-element-zoom-in 300ms cubic-bezier(.23,1,.32,1)",
        _reducedMotion: { animation: "none" },
      },
      "&[data-state=closed]": {
        animation: "rd-element-zoom-out 300ms cubic-bezier(.23,1,.32,1)",
        _reducedMotion: { animation: "none" },
      },
      _reducedMotion: { animation: "none" },
    },
    description: {
      overflowWrap: "anywhere",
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
          fontSize: "sm",
          height: "{sizes.control.sm}",
          lineHeight: "{sizes.control.sm}",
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
          fontSize: "md",
          height: "{sizes.control.md}",
          lineHeight: "{sizes.control.md}",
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
          fontSize: "md",
          height: "{sizes.control.lg}",
          lineHeight: "{sizes.control.lg}",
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
