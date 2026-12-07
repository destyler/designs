import { recipes } from "./components/index.js"
import { zincTokens, zincSemanticTokens, zincDarkMode } from "./tokens.js"
import type { Preset } from "@destyler-ui/system"
import { readyRecipeContracts } from "@destyler-ui/system"

export function createShadcnTheme(): Preset {
  return {
    name: "destyler-shadcn",
    recipeContracts: readyRecipeContracts,
    recipeScope: { root: ".rd-component", boundary: ".rd-component" },
    behaviorGuards: { ".rd-component [hidden]": { display: "none!important" } },
    theme: {
      tokens: {
        colors: zincTokens,
        sizes: {
          control: { sm: "32px", md: "36px", lg: "40px" },
          avatar: { sm: "24px", md: "32px", lg: "40px" },
          indicator: { sm: "14px", md: "16px", lg: "20px" },
          checkRow: { sm: "16px", md: "20px", lg: "24px" },
          switchTrack: { sm: "24px", md: "32px", lg: "44px" },
          switchHeight: { sm: "14px", md: "1.15rem", lg: "24px" },
          switchThumb: { sm: "12px", md: "16px", lg: "20px" },
          dialog: { sm: "320px", md: "32rem", lg: "640px" },
        },
        spacing: {
          1: "4px",
          2: "8px",
          3: "12px",
          4: "16px",
          6: "24px",
          xs: "4px",
          sm: "8px",
          md: "12px",
          lg: "16px",
        },
        radii: { xs: "4px", sm: "6px", md: "8px", lg: "10px", xl: "14px" },
        fonts: { body: "ui-sans-serif,system-ui,sans-serif" },
        fontSizes: { sm: "12px", md: "14px", lg: "16px", title: "18px" },
        fontWeights: { normal: 400, medium: 500, semibold: 600, bold: 700 },
        lineHeights: { tight: 1.2, normal: 1.5, relaxed: 1.75 },
        zIndex: { dropdown: 20, overlay: 40, modal: 50, toast: 60 },
        durations: { fast: "120ms", normal: "200ms", slow: "300ms" },
        easings: { standard: "cubic-bezier(.2,0,.2,1)" },
        opacity: { disabled: 0.5, muted: 0.7 },
        borderWidths: { thin: "1px", medium: "2px" },
        aspectRatios: { square: "1 / 1", video: "16 / 9" },
        shadows: {
          control: "0 1px 2px rgb(0 0 0 / 5%)",
          selected: "0 1px 2px rgb(0 0 0 / 9%)",
          small:
            "0 1px 3px 0 rgb(0 0 0 / 10%), 0 1px 2px -1px rgb(0 0 0 / 10%)",
          overlay:
            "0 4px 6px -1px rgb(0 0 0 / 10%), 0 2px 4px -2px rgb(0 0 0 / 10%)",
          modal:
            "0 10px 15px -3px rgb(0 0 0 / 10%), 0 4px 6px -4px rgb(0 0 0 / 10%)",
        },
      },
      keyframes: {
        "rd-shadcn-enter": {
          from: { opacity: 0, scale: "0.95" },
          to: { opacity: 1, scale: "1" },
        },
        "rd-shadcn-fade": { from: { opacity: 0 }, to: { opacity: 1 } },
      },
      semanticTokens: { colors: zincSemanticTokens },
      modes: { dark: { colors: zincDarkMode } },
      breakpoints: { sm: "640px", md: "768px", lg: "1024px", wide: "768px" },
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
      ":where([data-rd-theme])": { bg: "surface", color: "foreground" },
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
      bg: { property: "backgroundColor", tokens: "colors" },
      color: { property: "color", tokens: "colors" },
      borderColor: { property: "borderColor", tokens: "colors" },
      rounded: { property: "borderRadius", tokens: "radii" },
      shadow: { property: "boxShadow", tokens: "shadows" },
      gap: { property: "gap", tokens: "spacing" },
      p: { property: "padding", tokens: "spacing" },
      px: { property: "paddingInline", tokens: "spacing" },
      py: { property: "paddingBlock", tokens: "spacing" },
      m: { property: "margin", tokens: "spacing" },
      mx: { property: "marginInline", tokens: "spacing" },
      my: { property: "marginBlock", tokens: "spacing" },
      h: { property: "height", tokens: "sizes" },
      w: { property: "width", tokens: "sizes" },
      minH: { property: "minHeight", tokens: "sizes" },
      minW: { property: "minWidth", tokens: "sizes" },
      maxH: { property: "maxHeight", tokens: "sizes" },
      maxW: { property: "maxWidth", tokens: "sizes" },
      fontFamily: { property: "fontFamily", tokens: "fonts" },
      fontSize: { property: "fontSize", tokens: "fontSizes" },
      fontWeight: { property: "fontWeight", tokens: "fontWeights" },
      lineHeight: { property: "lineHeight", tokens: "lineHeights" },
      zIndex: { property: "zIndex", tokens: "zIndex" },
      opacity: { property: "opacity", tokens: "opacity" },
      borderWidth: { property: "borderWidth", tokens: "borderWidths" },
      transitionDuration: {
        property: "transitionDuration",
        tokens: "durations",
      },
      transitionTimingFunction: {
        property: "transitionTimingFunction",
        tokens: "easings",
      },
      aspectRatio: { property: "aspectRatio", tokens: "aspectRatios" },
    },
  }
}
