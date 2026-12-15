import type { Recipe } from "@destyler-ui/system"
import { iconMask } from "../../shared/icons"

/** Theme Chalk: select.scss, select-dropdown.scss, option.scss. */
export const selectRecipe = {
  slots: [
    "root",
    "control",
    "trigger",
    "valueText",
    "indicator",
    "label",
    "positioner",
    "content",
    "item",
    "itemText",
    "itemIndicator",
    "description",
    "empty",
    "error",
  ],
  base: {
    root: {
      gridTemplateColumns: "minmax(0,1fr)",
      display: "grid",
      gap: "sm",
      fontFamily: "{fonts.body}",
      color: "foreground",
      // ElFormItem renders a danger-colored leading asterisk for required
      // fields. The accessible trigger exposes the resolved requirement.
      "&:has([data-part=trigger][aria-required=true]) [data-part=label]::before":
        {
          content: '"*"',
          color: "destructive",
          marginInlineEnd: "4px",
        },
    },
    trigger: {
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
        "&:hover:not([data-disabled]):not([data-invalid]):not([aria-invalid=true]):not([data-state=open]):not(:focus)":
          {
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
        _focus: {
          boxShadow: "0 0 0 1px {colors.destructive} inset",
        },
        _focusVisible: {
          boxShadow: "0 0 0 1px {colors.destructive} inset",
        },
        _open: {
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
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "4px 12px",
      gap: "6px",
      minHeight: "32px",
      lineHeight: "24px",
      cursor: "pointer",
      _open: {
        "& [data-part=indicator]": { transform: "rotate(180deg)" },
        boxShadow: "0 0 0 1px {colors.primary} inset",
      },
      "&[data-placeholder-shown] [data-part=value-text]": {
        color: "placeholder",
      },
      "&[data-disabled] [data-part=value-text]": {
        color: "disabledText",
      },
    },
    // ElFormItem keeps the label in the standard text color even when
    // its child control is invalid or disabled.
    label: {
      overflowWrap: "anywhere",
      lineHeight: "22px",
      fontSize: "md",
      fontWeight: "normal",
      color: "text",
    },
    valueText: {
      display: "block",
      minWidth: 0,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      flex: 1,
      textAlign: "start",
      color: "text",
    },
    indicator: {
      transition: "transform 300ms ease",
      _reducedMotion: { transition: "none" },
      position: "relative",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      width: "14px",
      height: "14px",
      fontSize: 0,
      lineHeight: 0,
      "& > span": {
        display: "none",
      },
      "&::after": {
        content: '""',
        display: "block",
        width: "14px",
        height: "14px",
        backgroundColor: "currentColor",
        maskImage: iconMask("ArrowDown"),
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%,-50%)",
      },
      color: "placeholder",
      opacity: 1,
    },
    // Kit Select's positioner owns collision geometry, while the scrollable
    // listbox clips its children. Reserve the official 12px gutter here (Kit
    // already supplies 4px) and render the non-interactive arrow outside it.
    positioner: {
      // The message is a non-option and remains outside the semantic listbox.
      // Both siblings share a grid cell so the real popup surface encloses it.
      "&:has(> .rd-empty)": {
        display: "grid",
        gridTemplateAreas: '"popup"',
        gridTemplateColumns: "minmax(0,1fr)",
        "& > [data-part=content]": { gridArea: "popup", padding: 0 },
        "& > .rd-empty": { gridArea: "popup" },
      },
      "&:has(> [data-part=content][data-state=open]) > .rd-empty:not([hidden])":
        {
          animation: "rd-element-zoom-in 300ms cubic-bezier(.23,1,.32,1)",
          _reducedMotion: { animation: "none" },
        },
      "&:has(> [data-part=content][data-state=closed]) > .rd-empty:not([hidden])":
        {
          animation: "rd-element-zoom-out 300ms cubic-bezier(.23,1,.32,1)",
          _reducedMotion: { animation: "none" },
        },

      maxInlineSize: "min(calc(100vw - 16px), var(--available-width,100vw))",
      boxSizing: "border-box",
      "&:has(> [data-placement^=bottom]:not([hidden]))": {
        paddingBlockStart: "8px",
        "&::before": {
          content: '""',
          position: "absolute",
          boxSizing: "border-box",
          width: "10px",
          height: "10px",
          insetBlockStart: "3px",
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
        paddingBlockEnd: "8px",
        "&::before": {
          content: '""',
          position: "absolute",
          boxSizing: "border-box",
          width: "10px",
          height: "10px",
          insetBlockEnd: "3px",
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
      zIndex: "modal",
      position: "relative",
      transformOrigin: "var(--transform-origin,top)",
      boxSizing: "border-box",
      minWidth:
        "min(var(--reference-width),calc(100vw - 16px),var(--available-width,100vw))",
      maxHeight:
        "max(0px, min(274px, calc(var(--available-height, 282px) - 8px)))",
      overflowX: "hidden",
      overflowY: "auto",
      overscrollBehavior: "contain",
      padding: "6px 0",
      fontSize: "{fontSizes.md}",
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
      position: "relative",
      whiteSpace: "nowrap",
      overflow: "hidden",
      textOverflow: "ellipsis",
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
        bg: "transparent",
      },
    },
    itemText: { minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" },
    // Element Plus only renders a check icon for multiple selection; Ready Select is single-select.
    itemIndicator: { display: "none" },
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
    empty: {
      margin: 0,
      boxSizing: "border-box",
      minWidth: 0,
      minHeight: "42px",
      display: "grid",
      alignContent: "center",
      textAlign: "center",
      overflowWrap: "anywhere",
      padding: "10px 8px",
      fontSize: "md",
      lineHeight: "20px",
      color: "secondary",
      pointerEvents: "none",
      zIndex: "modal",
      transformOrigin: "var(--transform-origin,top)",
    },
    error: {
      overflowWrap: "anywhere",
      marginBlockStart: "4px",
      fontSize: "sm",
      lineHeight: 1.5,
      color: "destructive",
      margin: 0,
    },
  },
  variants: {
    size: {
      sm: {
        label: { fontSize: "sm" },
        trigger: {
          minH: "{sizes.control.sm}",
          h: "{sizes.control.sm}",
          padding: "2px 8px",
          fontSize: "sm",
          height: "{sizes.control.sm}",
          minHeight: "{sizes.control.sm}",
          lineHeight: "20px",
          gap: "4px",
        },
        item: {
          padding: "0 32px 0 20px",
          height: "34px",
          minHeight: "34px",
          fontSize: "md",
          lineHeight: "34px",
        },
      },
      md: {
        trigger: {
          minH: "{sizes.control.md}",
          h: "{sizes.control.md}",
          padding: "4px 12px",
          fontSize: "md",
          height: "{sizes.control.md}",
          minHeight: "{sizes.control.md}",
          lineHeight: "24px",
          gap: "6px",
        },
        item: {
          padding: "0 32px 0 20px",
          height: "34px",
          minHeight: "34px",
          fontSize: "md",
          lineHeight: "34px",
        },
      },
      lg: {
        trigger: {
          minH: "{sizes.control.lg}",
          h: "{sizes.control.lg}",
          padding: "8px 16px",
          fontSize: "md",
          height: "{sizes.control.lg}",
          minHeight: "{sizes.control.lg}",
          lineHeight: "24px",
          gap: "6px",
        },
        item: {
          padding: "0 32px 0 20px",
          height: "34px",
          minHeight: "34px",
          fontSize: "md",
          lineHeight: "34px",
        },
      },
    },
    variant: {
      outline: {},
      filled: {
        trigger: {
          "&:not([data-disabled]):not(:disabled)": {
            bg: "mutedSurface",
          },
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
    variant: "outline",
  },
} satisfies Recipe
