import { applyComponentNovaStyles } from "./components/index.js"
import type { Preset, SlotStyles, Style, TokenTree } from "@destyler-ui/system"
/** Current official Base Nova source mapping.
 * No Tailwind/Base UI runtime is required by Destyler consumers.
 * The existing New York reference remains available as an explicit style.
 */
export function applyNovaStyles(preset: Preset): Preset {
  const theme = preset.theme!
  const recipes = theme.slotRecipes!

  // Values from the official documentation globals.css, not the older Zinc theme.
  const light: TokenTree = {
    surface: "oklch(1 0 0)",
    foreground: "oklch(0% 0 0)",
    popover: "oklch(1 0 0)",
    popoverForeground: "oklch(0% 0 0)",
    toastDescription: "#3f3f3f",
    invalidBorder: "{colors.destructive}",
    primary: "oklch(0% 0 0)",
    onPrimary: "oklch(0.985 0 0)",
    secondary: "oklch(0.556 0 0)",
    highlight: "oklch(0.97 0 0)",
    mutedSurface: "oklch(0.97 0 0)",
    accentForeground: "oklch(0.205 0 0)",
    hairline: "oklch(0.922 0 0)",
    input: "oklch(0.922 0 0)",
    ring: "oklch(0.708 0 0)",
    switchOff: "{colors.input}",
    outlineButtonSurface: "{colors.surface}",
    outlineButtonBorder: "{colors.hairline}",
    outlineButtonHover: "{colors.mutedSurface}",
    outlineButtonExpanded: "{colors.mutedSurface}",
    switchThumb: "{colors.surface}",
    switchThumbChecked: "{colors.surface}",
  }
  const dark: TokenTree = {
    surface: "oklch(0.145 0 0)",
    foreground: "oklch(0.985 0 0)",
    popover: "oklch(0.205 0 0)",
    popoverForeground: "oklch(0.985 0 0)",
    toastDescription: "hsl(0, 0%, 91%)",
    invalidBorder: "color-mix(in oklch,{colors.destructive} 50%,transparent)",
    primary: "oklch(0.922 0 0)",
    onPrimary: "oklch(0.205 0 0)",
    secondary: "oklch(0.708 0 0)",
    highlight: "oklch(0.371 0 0)",
    mutedSurface: "oklch(0.269 0 0)",
    accentForeground: "oklch(0.985 0 0)",
    hairline: "oklch(1 0 0 / 10%)",
    input: "oklch(1 0 0 / 15%)",
    ring: "oklch(0.556 0 0)",
    switchThumb: "{colors.foreground}",
    switchThumbChecked: "{colors.onPrimary}",
    outlineButtonSurface: "{colors.controlSurface}",
    outlineButtonBorder: "{colors.input}",
    outlineButtonHover: "{colors.controlHover}",
    outlineButtonExpanded: "{colors.controlSurface}",
  }
  theme.semanticTokens = {
    ...theme.semanticTokens,
    effects: { avatarBlend: "darken" },
    colors: { ...(theme.semanticTokens!.colors as TokenTree), ...light },
  }
  theme.modes = {
    ...theme.modes,
    dark: {
      ...theme.modes!.dark,
      effects: { avatarBlend: "lighten" },
      colors: { ...(theme.modes!.dark.colors as TokenTree), ...dark },
    },
  }
  // Nova defaults live in System tokens, not hard-coded variant geometry,
  // so consumers retain the same control size override contract.
  theme.tokens = {
    ...theme.tokens,
    fonts: {
      ...(theme.tokens!.fonts as TokenTree),
      body: '"Geist Variable",Geist,ui-sans-serif,system-ui,sans-serif',
    },
    sizes: {
      ...(theme.tokens!.sizes as TokenTree),
      control: { sm: "28px", md: "32px", lg: "36px" },
      dialog: { sm: "320px", md: "384px", lg: "512px" },
      sliderThumb: { sm: "10px", md: "12px", lg: "16px" },
      sliderTrack: { sm: "3px", md: "4px", lg: "6px" },
      progressTrack: { sm: "3px", md: "4px", lg: "6px" },
    },
  }
  applyComponentNovaStyles(recipes)
  // Tailwind v4 applies hover only to devices whose primary pointer supports it.
  // Transform built-in Nova recipes, not consumer overrides or System conditions.
  const visited = new WeakSet<Style>()
  const gateHover = (style: Style) => {
    if (visited.has(style)) return
    visited.add(style)
    for (const [selector, value] of Object.entries(style)) {
      if (typeof value !== "object") continue
      gateHover(value)
      if (
        selector === "_hover" ||
        (selector.includes(":hover") && !selector.includes(":focus-visible"))
      ) {
        const media = "@media (hover: hover)"
        const existing = style[media]
        style[media] = {
          ...(typeof existing === "object" ? existing : {}),
          [selector]: value,
        }
        delete style[selector]
      }
    }
  }
  for (const recipe of Object.values(recipes)) {
    for (const slots of [
      recipe.base,
      ...Object.values(recipe.variants ?? {}).flatMap(Object.values),
      ...(recipe.compoundVariants ?? []).map((variant) => variant.css),
    ] as (SlotStyles | undefined)[]) {
      for (const style of Object.values(slots ?? {}))
        if (style) gateHover(style)
    }
  }
  return { ...preset, theme }
}
