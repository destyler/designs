import type { Recipe } from "@destyler-ui/system"

export const switchRecipe = {
  slots: ["root", "control", "thumb", "label", "description", "error"],
  base: {
    root: {
      display: "inline-flex",
      alignItems: "center",
      gap: "sm",
      fontFamily: "{fonts.body}",
      color: "foreground",
      maxWidth: "100%",
      minWidth: 0,
      position: "relative",
      cursor: "pointer",
      _disabled: { opacity: "disabled", cursor: "not-allowed" },
      _inputFocus: {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "ring",
        boxShadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: {
          outline: "3px solid Highlight",
          outlineOffset: "3px",
          boxShadow: "none",
        },
      },
      '&[data-invalid] [data-part="control"]': {
        borderColor: "{colors.invalidBorder}",
        boxShadow: "0 0 0 3px {colors.invalidRing}",
        _forcedColors: { outline: "1px solid CanvasText", boxShadow: "none" },
      },
      '&:has(input[aria-invalid=true]) [data-part="control"]': {
        borderColor: "{colors.invalidBorder}",
        boxShadow: "0 0 0 3px {colors.invalidRing}",
        _forcedColors: { outline: "1px solid CanvasText", boxShadow: "none" },
      },
      '&[data-invalid]:has(input:focus-visible) [data-part="control"]': {
        borderColor: "{colors.invalidBorder}",
        boxShadow: "0 0 0 3px {colors.invalidRing}",
        _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
      },
    },
    control: {
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      flex: "none",
      border: "1px solid transparent",
      shadow: "control",
      borderRadius: "999px",
      paddingInline: 0,
      transitionProperty: "all",
      transitionDuration: "150ms",
      bg: "switchOff",
      _contrastMore: { backgroundColor: "{colors.zincOutline}" },
      _forcedColors: { transitionProperty: "none" },
      _checked: { bg: "primary", borderColor: "primary" },
      boxShadow: "none",
    },
    thumb: {
      flex: "none",
      borderRadius: "50%",
      pointerEvents: "none",
      transitionProperty: "transform",
      transitionDuration: "150ms",
      bg: "switchThumb",
      _checked: {
        bg: "switchThumbChecked",
        transform:
          "translateX(calc(var(--rd-switch-track) - var(--rd-switch-thumb) - 2px))",
      },
      "&:dir(rtl)[data-state=checked]": {
        transform:
          "translateX(calc(var(--rd-switch-thumb) - var(--rd-switch-track) + 2px))",
      },
      _reducedMotion: { transition: "none" },
      _forcedColors: {
        forcedColorAdjust: "none",
        backgroundColor: "CanvasText",
        _checked: { backgroundColor: "Highlight" },
      },
    },
    label: {
      overflowWrap: "anywhere",
      fontWeight: "medium",
      lineHeight: 1,
      userSelect: "none",
      _invalid: { color: "{colors.destructive}" },
    },
    description: { textStyle: "helper", margin: "4px 0 0" },
    error: {
      textStyle: "helper",
      color: "destructive",
      marginBlockStart: "4px",
    },
  },
  variants: {
    size: {
      sm: {
        root: { minH: 0 },
        control: {
          w: "switchTrack.sm",
          h: "switchHeight.sm",
          "--rd-switch-track": "{sizes.switchTrack.sm}",
          "--rd-switch-thumb": "{sizes.switchThumb.sm}",
        },
        thumb: { w: "switchThumb.sm", h: "switchThumb.sm" },
        label: { fontSize: "sm" },
      },
      md: {
        root: { minH: 0 },
        control: {
          w: "switchTrack.md",
          h: "switchHeight.md",
          "--rd-switch-track": "{sizes.switchTrack.md}",
          "--rd-switch-thumb": "{sizes.switchThumb.md}",
        },
        thumb: { w: "switchThumb.md", h: "switchThumb.md" },
        label: { fontSize: "md" },
      },
      lg: {
        root: { minH: 0 },
        control: {
          w: "switchTrack.lg",
          h: "switchHeight.lg",
          "--rd-switch-track": "{sizes.switchTrack.lg}",
          "--rd-switch-thumb": "{sizes.switchThumb.lg}",
        },
        thumb: { w: "switchThumb.lg", h: "switchThumb.lg" },
        label: { fontSize: "lg" },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
