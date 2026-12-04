import type { Recipe, Style } from "@destyler-ui/system"

const label: Style = {
  fontWeight: "medium",
  lineHeight: 1,
  userSelect: "none",
  overflowWrap: "anywhere",
}
const helper: Style = {
  margin: 0,
  color: "secondary",
  fontSize: "md",
  lineHeight: "normal",
  overflowWrap: "anywhere",
}
const focus: Style = {
  outline: "2px solid transparent",
  outlineOffset: "2px",
  borderColor: "ring",
  boxShadow: "0 0 0 3px {colors.ringHalf}",
  _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
}
const disabled: Style = { opacity: "disabled", cursor: "not-allowed" }
const control: Style = {
  boxSizing: "border-box",
  minWidth: 0,
  maxWidth: "100%",
  border: "1px solid {colors.input}",
  rounded: "md",
  shadow: "control",
  bg: "controlSurface",
  color: "foreground",
  font: "inherit",
  px: "md",
  _focusVisible: focus,
  _invalid: { borderColor: "destructive" },
  _disabled: disabled,
}
const button: Style = {
  ...control,
  display: "inline-flex",
  justifyContent: "center",
  alignItems: "center",
  fontWeight: "medium",
  cursor: "pointer",
  overflowWrap: "anywhere",
  _hover: { bg: "highlight" },
}
const primaryButton: Style = {
  ...button,
  bg: "primary",
  color: "onPrimary",
  borderColor: "primary",
  "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
    opacity: 0.9,
  },
}
const grid: Style = {
  display: "grid",
  minWidth: 0,
  gap: "sm",
  fontFamily: "{fonts.body}",
  color: "foreground",
}
const flex: Style = {
  display: "flex",
  flexWrap: "wrap",
  gap: "sm",
  alignItems: "center",
  minWidth: 0,
}
const closeButton: Style = {
  minWidth: "24px",
  minHeight: "24px",
  border: "1px solid transparent",
  rounded: "sm",
  bg: "transparent",
  color: "inherit",
  font: "inherit",
  cursor: "pointer",
  _hover: { borderColor: "outline" },
  _focusVisible: focus,
  _disabled: disabled,
}
const size = (...slots: string[]) =>
  Object.fromEntries(
    (["sm", "md", "lg"] as const).map((t) => [
      t,
      Object.fromEntries(
        slots.map((slot) => [
          slot,
          { minHeight: "{sizes.control." + t + "}", fontSize: t },
        ]),
      ),
    ]),
  )
const defaultVariants = { size: "md" } as const

export const formRecipes = {
  clipboard: {
    slots: ["root", "label", "control", "input", "copyTrigger", "status"],
    base: {
      root: grid,
      label,
      control: flex,
      input: { ...control, flex: "1 1 12ch" },
      copyTrigger: {
        ...primaryButton,
        '&[aria-disabled="true"]': { cursor: "wait" },
      },
      status: helper,
    },
    variants: { size: size("input", "copyTrigger") },
    defaultVariants,
  },
  "color-picker": {
    slots: [
      "root",
      "control",
      "valueSwatch",
      "swatchGroup",
      "swatchTrigger",
      "label",
      "input",
    ],
    base: {
      root: { ...grid, justifyItems: "start" },
      label,
      control: flex,
      swatchGroup: flex,
      input: {
        ...control,
        width: "10ch",
        fontFamily: "ui-monospace,monospace",
      },
      valueSwatch: {
        boxSizing: "border-box",
        border: "1px solid {colors.hairline}",
        rounded: "md",
      },
      swatchTrigger: {
        boxSizing: "border-box",
        border: "1px solid {colors.hairline}",
        rounded: "md",
        background: "var(--color)",
        cursor: "pointer",
        padding: 0,
        '&[aria-pressed="true"]': {
          outline: "2px solid {colors.primary}",
          outlineOffset: "1px",
        },
        _focusVisible: focus,
        _disabled: disabled,
      },
    },
    variants: {
      size: Object.fromEntries(
        (["sm", "md", "lg"] as const).map((t) => [
          t,
          {
            input: { minHeight: "{sizes.control." + t + "}", fontSize: t },
            valueSwatch: {
              width: "{sizes.control." + t + "}",
              height: "{sizes.control." + t + "}",
            },
            swatchTrigger: {
              width: "{sizes.control." + t + "}",
              height: "{sizes.control." + t + "}",
            },
          },
        ]),
      ),
    },
    defaultVariants,
  },
  dynamic: {
    slots: [
      "root",
      "label",
      "control",
      "item",
      "itemPreview",
      "itemText",
      "itemDeleteTrigger",
      "input",
      "clearTrigger",
      "addTrigger",
      "count",
      "hint",
      "error",
    ],
    base: {
      root: grid,
      label,
      control: {
        ...flex,
        boxSizing: "border-box",
        p: "xs",
        border: "1px solid {colors.hairline}",
        rounded: "md",
        bg: "surface",
        _focusWithin: { borderColor: "primary" },
      },
      item: { maxInlineSize: "100%" },
      itemPreview: {
        display: "flex",
        alignItems: "center",
        gap: "xs",
        maxInlineSize: "100%",
        paddingInlineStart: "6px",
        border: "1px solid {colors.hairline}",
        rounded: "sm",
        bg: "highlight",
        _highlighted: {
          outline: "2px solid {colors.primary}",
          outlineOffset: 0,
          _forcedColors: { outlineColor: "Highlight" },
        },
      },
      itemText: { minWidth: 0, overflowWrap: "anywhere" },
      itemDeleteTrigger: closeButton,
      input: {
        flex: "1 1 8rem",
        inlineSize: "8rem",
        minWidth: 0,
        maxWidth: "100%",
        padding: "4px 6px",
        border: 0,
        bg: "transparent",
        color: "inherit",
        font: "inherit",
        _focusVisible: focus,
        _disabled: disabled,
      },
      clearTrigger: closeButton,
      addTrigger: closeButton,
      count: helper,
      hint: helper,
      error: {
        ...helper,
        "&:not(:empty)": { color: "foreground", fontWeight: "semibold" },
        _empty: { position: "absolute" },
      },
    },
    variants: { size: size("control", "itemPreview", "input") },
    defaultVariants,
  },
  edit: {
    slots: [
      "root",
      "label",
      "area",
      "preview",
      "input",
      "control",
      "editTrigger",
      "submitTrigger",
      "cancelTrigger",
    ],
    base: {
      root: grid,
      label,
      area: { minWidth: 0 },
      preview: {
        overflowWrap: "anywhere",
        "&[data-placeholder-shown]": { color: "secondary" },
      },
      input: { ...control, width: "min(22rem, 100%)" },
      control: flex,
      editTrigger: button,
      submitTrigger: primaryButton,
      cancelTrigger: button,
    },
    variants: {
      size: size("input", "editTrigger", "submitTrigger", "cancelTrigger"),
    },
    defaultVariants,
  },
  field: {
    slots: ["root", "label", "input", "description", "error"],
    base: {
      root: grid,
      label,
      input: {
        ...control,
        width: "100%",
        lineHeight: "20px",
        padding: "4px 12px",
        transitionProperty: "color,box-shadow",
        transitionDuration: "150ms",
        outline: "none",
        _invalid: {
          borderColor: "destructive",
          _focusVisible: { boxShadow: "0 0 0 3px {colors.invalidRing}" },
        },
      },
      description: helper,
      error: { ...helper, color: "foreground", fontWeight: "medium" },
    },
    variants: {
      size: {
        ...size("input"),
        md: {
          input: {
            minHeight: "{sizes.control.md}",
            height: "{sizes.control.md}",
            fontSize: "lg",
            lineHeight: "24px",
            "@media (min-width: 768px)": { fontSize: "md", lineHeight: "20px" },
          },
        },
      },
    },
    defaultVariants,
  },
  "file-upload": {
    slots: [
      "root",
      "label",
      "trigger",
      "itemGroup",
      "item",
      "itemName",
      "itemDeleteTrigger",
      "status",
    ],
    base: {
      root: { ...grid, justifyItems: "start" },
      label,
      trigger: primaryButton,
      itemGroup: {
        display: "grid",
        width: "100%",
        gap: "xs",
        p: 0,
        margin: 0,
        listStyle: "none",
      },
      item: { ...flex, justifyContent: "space-between" },
      itemName: { minWidth: 0, overflowWrap: "anywhere" },
      itemDeleteTrigger: button,
      status: { ...helper, minWidth: 0 },
    },
    variants: { size: size("trigger", "itemDeleteTrigger") },
    defaultVariants,
  },
  "otp-input": {
    slots: ["root", "label", "control", "input"],
    base: {
      root: grid,
      label,
      control: { ...flex, gap: 0, flexWrap: "nowrap" },
      input: {
        ...control,
        position: "relative",
        lineHeight: "20px",
        transitionProperty: "all",
        transitionDuration: "150ms",
        outline: "none",
        borderRadius: 0,
        borderInlineEndWidth: 0,
        "&:first-of-type": {
          borderStartStartRadius: "{radii.md}",
          borderEndStartRadius: "{radii.md}",
        },
        "&:last-of-type": {
          borderStartEndRadius: "{radii.md}",
          borderEndEndRadius: "{radii.md}",
          borderInlineEndWidth: "1px",
        },
        _focusVisible: { ...focus, position: "relative", zIndex: 1 },
        textAlign: "center",
        px: "xs",
        fontVariantNumeric: "tabular-nums",
      },
    },
    variants: {
      size: Object.fromEntries(
        (["sm", "md", "lg"] as const).map((t) => [
          t,
          {
            input: {
              width: "{sizes.control." + t + "}",
              minHeight: "{sizes.control." + t + "}",
              height: "{sizes.control." + t + "}",
              fontSize: t,
            },
          },
        ]),
      ),
    },
    defaultVariants,
  },
  "toggle-group": {
    slots: ["root", "item"],
    base: {
      root: {
        ...flex,
        alignItems: "center",
        width: "fit-content",
        gap: 0,
        borderRadius: "{radii.md}",
        '&[data-orientation="vertical"]': { flexDirection: "column" },
      },
      item: {
        ...button,
        flexShrink: 0,
        minWidth: 0,
        paddingInline: "12px",
        lineHeight: "20px",
        borderRadius: 0,
        boxShadow: "none",
        bg: "transparent",
        "&:first-child": {
          borderStartStartRadius: "{radii.md}",
          borderEndStartRadius: "{radii.md}",
        },
        "&:last-child": {
          borderStartEndRadius: "{radii.md}",
          borderEndEndRadius: "{radii.md}",
        },
        "&:not(:first-child)": { borderInlineStartWidth: 0 },
        "&:focus-visible": { zIndex: 10 },
        '&[aria-pressed="true"]': {
          bg: "highlight",
          color: "accentForeground",
        },
      },
    },
    variants: { size: size("item") },
    defaultVariants,
  },
} satisfies Record<string, Recipe>
