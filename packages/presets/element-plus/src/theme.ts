import type { Preset } from "@destyler-ui/system"
import { readyRecipeContracts } from "@destyler-ui/system"
import { recipes } from "./components/index"
import { tokens, semanticTokens, modes } from "./tokens"

export function createElementPlusTheme(): Preset {
  return {
    name: "destyler-element-plus",
    recipeScope: {
      root: ".rd-component",
      boundary: ".rd-component",
    },
    behaviorGuards: {
      ".rd-component [hidden]": {
        display: "none!important",
      },
    },
    theme: {
      tokens: tokens,
      keyframes: {
        "rd-element-fade-in": { from: { opacity: 0 }, to: { opacity: 1 } },
        "rd-element-fade-out": { from: { opacity: 1 }, to: { opacity: 0 } },
        "rd-element-zoom-in": {
          from: { opacity: 0, transform: "scaleY(0)" },
          to: { opacity: 1, transform: "scaleY(1)" },
        },
        "rd-element-zoom-out": {
          from: { opacity: 1, transform: "scaleY(1)" },
          to: { opacity: 0, transform: "scaleY(0)" },
        },
        "rd-element-dialog-in": {
          from: { opacity: 0, transform: "translateY(-20px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
        "rd-element-dialog-out": {
          from: { opacity: 1, transform: "translateY(0)" },
          to: { opacity: 0, transform: "translateY(-20px)" },
        },
        "rd-element-collapse-in": {
          from: { height: 0, overflow: "hidden", paddingBlock: 0 },
          to: { height: "var(--destyler-height,auto)", overflow: "hidden" },
        },
        "rd-element-collapse-out": {
          from: { height: "var(--destyler-height,auto)", overflow: "hidden" },
          to: { height: 0, paddingBlock: 0, overflow: "hidden" },
        },
        "rd-element-progress-indeterminate": {
          from: { left: "-100%" },
          to: { left: "100%" },
        },
        "rd-element-upload-in": {
          from: { opacity: 0, transform: "translateY(-30px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
        "rd-element-upload-out": {
          from: { opacity: 1, transform: "translateY(0)" },
          to: { opacity: 0, transform: "translateY(-30px)" },
        },
        "rd-element-notification-in": {
          // Theme Chalk moves from right:0 + translateX(100%) to the 16px inset.
          // Only the leave transition fades opacity.
          from: { translate: "calc(100% + 16px) 0" },
          to: { translate: "0 0" },
        },
      },
      semanticTokens: semanticTokens,
      modes: modes,
      breakpoints: {
        sm: "640px",
        md: "768px",
        lg: "1024px",
        wide: "768px",
      },
      textStyles: {
        helper: {
          color: "{colors.secondary}",
          fontSize: "{fontSizes.md}",
          lineHeight: 1.5,
        },
      },
      slotRecipes: structuredClone(recipes),
    },
    globalCss: {
      ":where(:root,[data-rd-theme])": {
        _contrastMore: {
          "--rd-system-colors--hairline": "{colors.outline}",
          "--rd-system-colors--input": "{colors.outline}",
        },
      },
      ":where([data-rd-theme])": {
        bg: "surface",
        color: "foreground",
      },
      ":where(.rd-component, .rd-component *, .rd-component::before, .rd-component::after, .rd-component *::before, .rd-component *::after)":
        {
          boxSizing: "border-box",
          borderColor: "{colors.hairline}",
          outlineColor: "{colors.ringHalf}",
        },
      ":where(.rd-component button, .rd-component input, .rd-component select, .rd-component textarea, button.rd-component, input.rd-component)":
        {
          font: "inherit",
          letterSpacing: "inherit",
          color: "inherit",
        },
      ":where(.rd-component)": {
        fontFamily: "{fonts.body}",
        fontSize: "{fontSizes.md}",
        lineHeight: "{lineHeights.normal}",
        color: "foreground",
      },
    },
    conditions: {
      pressed: '&[data-state="on"]',
      indeterminate: '&[data-state="indeterminate"]',
      hover: "&:hover",
      active: "&:active",
      focus: "&:focus",
      focusVisible: "&:focus-visible",
      focusWithin: "&:focus-within",
      invalid: "&:is([data-invalid],[aria-invalid=true])",
      open: "&[data-state=open]",
      selected: "&:is([data-selected],[aria-selected=true])",
      reducedMotion: "@media (prefers-reduced-motion: reduce)",
      forcedColors: "@media (forced-colors: active)",
      contrastMore: "@media (prefers-contrast: more)",
      highlighted: "&[data-highlighted]",
      checked: '&[data-state="checked"]',
      disabled: "&:is([data-disabled],:disabled)",
      radioFocus: '&:has(input:focus-visible) [data-part="item-control"]',
      checkedDot: '&[data-state="checked"]::before',
      dragging: "&[data-dragging]",
      empty: "&:empty",
      inputFocus: '&:has(input:focus-visible) [data-part="control"]',
    },
    utilities: {
      bg: {
        property: "backgroundColor",
        tokens: "colors",
      },
      color: {
        property: "color",
        tokens: "colors",
      },
      borderColor: {
        property: "borderColor",
        tokens: "colors",
      },
      rounded: {
        property: "borderRadius",
        tokens: "radii",
      },
      shadow: {
        property: "boxShadow",
        tokens: "shadows",
      },
      gap: {
        property: "gap",
        tokens: "spacing",
      },
      p: {
        property: "padding",
        tokens: "spacing",
      },
      px: {
        property: "paddingInline",
        tokens: "spacing",
      },
      py: {
        property: "paddingBlock",
        tokens: "spacing",
      },
      m: {
        property: "margin",
        tokens: "spacing",
      },
      mx: {
        property: "marginInline",
        tokens: "spacing",
      },
      my: {
        property: "marginBlock",
        tokens: "spacing",
      },
      h: {
        property: "height",
        tokens: "sizes",
      },
      w: {
        property: "width",
        tokens: "sizes",
      },
      minH: {
        property: "minHeight",
        tokens: "sizes",
      },
      minW: {
        property: "minWidth",
        tokens: "sizes",
      },
      maxH: {
        property: "maxHeight",
        tokens: "sizes",
      },
      maxW: {
        property: "maxWidth",
        tokens: "sizes",
      },
      fontFamily: {
        property: "fontFamily",
        tokens: "fonts",
      },
      fontSize: {
        property: "fontSize",
        tokens: "fontSizes",
      },
      fontWeight: {
        property: "fontWeight",
        tokens: "fontWeights",
      },
      lineHeight: {
        property: "lineHeight",
        tokens: "lineHeights",
      },
      zIndex: {
        property: "zIndex",
        tokens: "zIndex",
      },
      opacity: {
        property: "opacity",
        tokens: "opacity",
      },
      borderWidth: {
        property: "borderWidth",
        tokens: "borderWidths",
      },
      transitionDuration: {
        property: "transitionDuration",
        tokens: "durations",
      },
      transitionTimingFunction: {
        property: "transitionTimingFunction",
        tokens: "easings",
      },
      aspectRatio: {
        property: "aspectRatio",
        tokens: "aspectRatios",
      },
    },
    recipeContracts: readyRecipeContracts,
  }
}
