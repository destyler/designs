import type { Preset, RecipePatch, Style, TokenTree } from "@destyler-ui/system"
import { applyControls } from "./nova/controls.js"
import { applyCollections } from "./nova/collections.js"
import { applyOverlays } from "./nova/overlays.js"
import { applyLayout } from "./nova/layout.js"
import { applyExtensions } from "./nova/extensions.js"
/** Current official Base Nova source mapping.
 * No Tailwind/Base UI runtime is required by Destyler consumers.
 * The existing New York reference remains available as an explicit style.
 */
export function applyNovaStyles(preset: Preset): Preset {
  const theme = preset.theme!
  const recipes = structuredClone(theme.slotRecipes!)
  theme.slotRecipes = recipes
  const set = (family: string, slot: string, values: Style) => {
    const recipe = recipes[family]
    recipe.base = {
      ...recipe.base,
      [slot]: { ...recipe.base?.[slot], ...values },
    }
  }
  const sized = (family: string, size: string, slot: string, values: Style) => {
    const recipe: RecipePatch = recipes[family]
    const styles = recipe.variants!.size![size]
    styles[slot] = { ...styles[slot], ...values }
  }

  // Values from the official documentation globals.css, not the older Zinc theme.
  const light: TokenTree = {
    surface: "oklch(1 0 0)",
    foreground: "oklch(0% 0 0)",
    popover: "oklch(1 0 0)",
    popoverForeground: "oklch(0% 0 0)",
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
    switchThumb: "{colors.surface}",
    switchThumbChecked: "{colors.surface}",
  }
  const dark: TokenTree = {
    surface: "oklch(0.145 0 0)",
    foreground: "oklch(0.985 0 0)",
    popover: "oklch(0.205 0 0)",
    popoverForeground: "oklch(0.985 0 0)",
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
  const patch = { recipes, set, sized }
  applyControls(patch)
  applyCollections(patch)
  applyOverlays(patch)
  applyLayout(patch)
  applyExtensions(patch)
  return { ...preset, theme }
}
