import type { Preset, RecipePatch, Style, TokenTree } from "@destyler-ui/system"

// Exact Lucide line geometry used by upstream, rendered as a CSS mask so
// the same vector works in all four native adapters without an icon runtime.
function glyph(path: string, size = "16px"): Style {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    path +
    '"/></svg>'
  return {
    content: '""',
    display: "block",
    width: size,
    height: size,
    backgroundColor: "currentColor",
    maskImage: 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")',
    maskSize: "contain",
    maskRepeat: "no-repeat",
    maskPosition: "center",
  }
}

/** Draft Base Nova source mapping: first actual-source-verified families only.
 * No Tailwind/Base UI runtime is required by Destyler consumers.
 * The existing New York reference remains intact until the full migration.
 */
export function applyNovaCandidate(preset: Preset): Preset {
  const theme = preset.theme!
  const recipes = theme.slotRecipes!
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
    accentForeground: "oklch(0.205 0 0)",
    hairline: "oklch(0.922 0 0)",
    input: "oklch(0.922 0 0)",
    ring: "oklch(0.708 0 0)",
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
    accentForeground: "oklch(0.985 0 0)",
    hairline: "oklch(1 0 0 / 10%)",
    input: "oklch(1 0 0 / 15%)",
    ring: "oklch(0.556 0 0)",
  }
  theme.semanticTokens = {
    ...theme.semanticTokens,
    colors: { ...(theme.semanticTokens!.colors as TokenTree), ...light },
  }
  theme.modes = {
    ...theme.modes,
    dark: {
      ...theme.modes!.dark,
      colors: { ...(theme.modes!.dark.colors as TokenTree), ...dark },
    },
  }
  const popupRing =
    "0 0 0 1px color-mix(in oklch,{colors.foreground} 10%,transparent)"
  set("select", "trigger", {
    gap: "6px",
    rounded: "lg",
    boxShadow: "none",
    transitionProperty:
      "color,background-color,border-color,outline-color,text-decoration-color,fill,stroke",
    userSelect: "none",
    _focusVisible: {
      borderColor: "ring",
      boxShadow: "0 0 0 3px {colors.ringHalf}",
      _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
    },
  })
  set("select", "valueText", {
    display: "flex",
    flex: 1,
    textAlign: "start",
    gap: "6px",
  })
  set("select", "indicator", {
    opacity: 1,
    "&::after": {
      ...glyph("m6 9 6 6 6-6"),
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: "translate(-50%,-50%)",
    },
  })
  set("select", "content", {
    minWidth: "max(9rem,var(--reference-width))",
    border: 0,
    rounded: "lg",
    boxShadow: popupRing + ", {shadows.overlay}",
    _open: { animation: "rd-shadcn-enter 100ms ease-out" },
  })
  set("select", "item", { rounded: "md", gap: "6px" })
  set("select", "itemIndicator", {
    width: "16px",
    height: "16px",
    color: "inherit",
    "&::after": glyph("M20 6 9 17l-5-5"),
  })
  for (const [size, height] of [
    ["sm", "28px"],
    ["md", "32px"],
    ["lg", "36px"],
  ] as const) {
    sized("select", size, "trigger", {
      minH: height,
      h: height,
      padding: "8px 8px 8px 10px",
      fontSize: "md",
      ...(size === "sm" ? { rounded: "md" } : {}),
    })
    sized("select", size, "item", { padding: "4px 32px 4px 6px" })
  }

  set("checkbox", "control", {
    boxShadow: "none",
    transitionProperty:
      "color,background-color,border-color,outline-color,text-decoration-color,fill,stroke",
  })
  set("checkbox", "indicator", { "&::after": glyph("M20 6 9 17l-5-5", "14px") })
  set("switch", "control", { boxShadow: "none" })
  for (const size of ["sm", "md", "lg"]) {
    sized("checkbox", size, "root", { minHeight: 0 })
    sized("switch", size, "root", { minH: 0 })
  }

  set("dialog", "trigger", {
    minH: "32px",
    h: "32px",
    padding: "0 10px",
    gap: "6px",
    rounded: "lg",
    border: "1px solid transparent",
    backgroundClip: "padding-box",
    userSelect: "none",
    _hover: {
      backgroundColor: "color-mix(in oklch,{colors.primary} 80%,transparent)",
    },
  })
  set("dialog", "backdrop", {
    backgroundColor: "rgb(0 0 0 / 10%)",
    backdropFilter: "blur(4px)",
    _open: { animation: "rd-shadcn-fade 100ms ease-out" },
  })
  set("dialog", "content", {
    border: 0,
    rounded: "xl",
    bg: "popover",
    color: "popoverForeground",
    boxShadow: popupRing,
    fontSize: "md",
    _open: { animation: "rd-shadcn-enter 100ms ease-out" },
  })
  set("dialog", "title", {
    fontWeight: "medium",
    fontSize: "lg",
    lineHeight: 1,
    paddingInline: 0,
    paddingInlineEnd: "28px",
    textAlign: "start",
  })
  set("dialog", "description", { textAlign: "start" })
  for (const [size, width] of [
    ["sm", "320px"],
    ["md", "384px"],
    ["lg", "512px"],
  ] as const)
    sized("dialog", size, "content", {
      width: "min(" + width + ",100%)",
      padding: "16px",
    })
  set("dialog", "closeTrigger", {
    width: "28px",
    height: "28px",
    rounded: "md",
    opacity: 1,
    _hover: { bg: "highlight" },
    "&::before": { display: "none" },
    "&::after": glyph("M18 6 6 18 M6 6 18 18"),
  })

  return { ...preset, theme }
}
