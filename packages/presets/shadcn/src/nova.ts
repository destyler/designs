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
  for (const size of ["sm", "md", "lg"] as const) {
    sized("select", size, "trigger", {
      minH: "control." + size,
      h: "control." + size,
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
    minH: "control.md",
    h: "control.md",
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
  for (const size of ["sm", "md", "lg"] as const)
    sized("dialog", size, "content", {
      width: "min({sizes.dialog." + size + "},100%)",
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

  // Inputs, choice controls and progress: Nova uses a 28/32/36 control
  // scale and a 4px progress/slider track. The component sizes are independent
  // of the legacy recipe options, so preserve the public sm/md/lg axes.
  const controlSizes = ["sm", "md", "lg"] as const
  set("field", "input", {
    rounded: "lg",
    padding: "4px 10px",
    boxShadow: "none",
    transitionProperty:
      "color,background-color,border-color,outline-color,text-decoration-color,fill,stroke",
    _disabled: {
      opacity: "disabled",
      cursor: "not-allowed",
      backgroundColor: "color-mix(in oklch,{colors.input} 50%,transparent)",
    },
  })
  set("field", "label", { lineHeight: "1.375" })
  set("field", "error", { color: "destructive", fontWeight: "normal" })
  set("fieldset", "root", { gap: "16px" })
  set("fieldset", "legend", { marginBlockEnd: "6px", paddingInline: 0 })
  for (const size of controlSizes) {
    const height = "{sizes.control." + size + "}"
    sized("field", size, "input", { minHeight: height, height })
    sized("otp-input", size, "input", {
      width: height,
      height,
      minHeight: height,
      fontSize: "md",
    })
    sized("toggle", size, "root", {
      minH: height,
      h: height,
      minW: height,
      paddingInline: "10px",
      fontSize: size === "sm" ? "0.8rem" : "md",
    })
    sized("toggle-group", size, "item", {
      minHeight: height,
      height,
      fontSize: size === "sm" ? "0.8rem" : "md",
    })
    sized("combobox", size, "input", { minH: height, height, fontSize: "md" })
    sized("combobox", size, "trigger", { minW: height })
    sized("combobox", size, "clearTrigger", { minW: height })
  }
  set("otp-input", "input", {
    boxShadow: "none",
    "&:first-of-type": {
      borderStartStartRadius: "{radii.lg}",
      borderEndStartRadius: "{radii.lg}",
    },
    "&:last-of-type": {
      borderStartEndRadius: "{radii.lg}",
      borderEndEndRadius: "{radii.lg}",
      borderInlineEndWidth: "1px",
    },
  })
  set("radio-group", "itemControl", {
    boxShadow: "none",
    _checked: { bg: "primary", borderColor: "primary", color: "onPrimary" },
    _checkedDot: {
      content: '""',
      width: "50%",
      height: "50%",
      borderRadius: "50%",
      bg: "onPrimary",
      _forcedColors: {
        backgroundColor: "Highlight",
        forcedColorAdjust: "none",
      },
    },
  })
  set("radio-group", "label", { fontWeight: "medium", lineHeight: 1 })
  set("radio-group", "items", { gap: "8px" })
  set("radio-group", "itemText", { lineHeight: 1 })
  for (const size of controlSizes)
    sized("radio-group", size, "item", { minH: 0 })
  for (const size of controlSizes) {
    sized("slider", size, "root", {
      "--rd-slider-thumb": "{sizes.sliderThumb." + size + "}",
      "--rd-slider-track": "{sizes.sliderTrack." + size + "}",
    })
  }
  const horizontal = recipes.slider.variants!.orientation!.horizontal
  horizontal.control = {
    ...horizontal.control,
    minHeight: "var(--rd-slider-track)",
  }
  set("slider", "track", { bg: "mutedSurface" })
  set("slider", "thumb", {
    border: "1px solid {colors.ring}",
    boxShadow: "none",
    _hover: { boxShadow: "0 0 0 3px {colors.ringHalf}" },
    _focusVisible: {
      outline: "2px solid transparent",
      boxShadow: "0 0 0 3px {colors.ringHalf}",
      _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
    },
  })
  set("progress", "root", { display: "flex", flexWrap: "wrap", gap: "12px" })
  set("progress", "track", {
    display: "flex",
    alignItems: "center",
    overflow: "hidden auto",
    bg: "mutedSurface",
  })
  for (const size of controlSizes)
    sized("progress", size, "track", {
      height: "{sizes.progressTrack." + size + "}",
    })

  // Collection surfaces share the same Nova menu ring, tighter item spacing
  // and official rounded-lg container / rounded-md item anatomy.
  set("breadcrumbs", "list", {
    gap: "6px",
    "@media (min-width: 640px)": { gap: "6px" },
  })
  set("breadcrumbs", "item", { gap: "4px" })
  set("avatar", "root", {
    overflow: "visible",
    "&::after": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "50%",
      border: "1px solid {colors.hairline}",
      pointerEvents: "none",
      mixBlendMode: "{effects.avatarBlend}",
    },
  })
  set("avatar", "image", { borderRadius: "50%" })
  set("avatar", "fallback", {
    borderRadius: "50%",
    bg: "mutedSurface",
    color: "secondary",
  })
  set("collapse", "itemTrigger", {
    gap: "normal",
    padding: "10px 0",
    borderRadius: "{radii.lg}",
    border: "1px solid transparent",
  })
  set("collapse", "itemContent", { padding: "0 0 10px" })
  set("collapse", "itemIndicator", {
    color: "secondary",
    width: "16px",
    height: "16px",
    fontSize: 0,
    display: "grid",
    placeItems: "center",
    lineHeight: 0,
    "&::after": glyph("m6 9 6 6 6-6"),
  })
  set("navigation-menu", "list", { gap: 0 })
  set("navigation-menu", "trigger", {
    borderRadius: "{radii.lg}",
    padding: "6px 10px",
  })
  set("navigation-menu", "link", { borderRadius: "{radii.lg}", padding: "8px" })
  set("navigation-menu", "content", {
    border: 0,
    borderRadius: "{radii.lg}",
    boxShadow: popupRing + ", {shadows.small}",
    backgroundColor: "{colors.popover}",
    color: "{colors.popoverForeground}",
  })
  set("tabs", "list", {
    backgroundColor: "{colors.mutedSurface}",
    "&:not([data-orientation=vertical])": { height: "32px" },
  })
  set("tabs", "trigger", { padding: "2px 6px", minHeight: 0 })
  for (const size of controlSizes) {
    const height = "calc({sizes.control." + size + "} - 7px)"
    sized("tabs", size, "trigger", { minHeight: height, height })
    sized("tabs", size, "list", {
      "&:not([data-orientation=vertical])": {
        height: "{sizes.control." + size + "}",
      },
    })
  }
  set("toggle", "root", {
    gap: "4px",
    rounded: "lg",
    boxShadow: "none",
    _hover: { bg: "mutedSurface", color: "foreground" },
    _pressed: { bg: "mutedSurface", color: "foreground" },
  })
  sized("toggle", "sm", "root", { rounded: "md" })
  set("toggle-group", "root", { borderRadius: "{radii.lg}" })
  set("toggle-group", "item", {
    paddingInline: "8px",
    "&:first-child": {
      borderStartStartRadius: "{radii.lg}",
      borderEndStartRadius: "{radii.lg}",
    },
    "&:last-child": {
      borderStartEndRadius: "{radii.lg}",
      borderEndEndRadius: "{radii.lg}",
    },
    '&[aria-pressed="true"]': { bg: "mutedSurface", color: "foreground" },
  })
  // Nova Calendar: the official style sets --cell-size to spacing(7)
  // and --cell-radius to radius-md. Preserve Kit's keyboard navigation.
  set("calendar", "root", {
    width: "min(100%, calc(7 * {sizes.control.sm} + 16px))",
    padding: "8px",
  })
  set("calendar", "tableCellTrigger", {
    minHeight: "{sizes.control.sm}",
    borderRadius: "{radii.md}",
    fontWeight: "normal",
  })
  set("calendar", "table", {
    marginTop: "8px",
    borderCollapse: "separate",
    borderSpacing: "0 8px",
  })
  set("calendar", "prevTrigger", {
    minHeight: "{sizes.control.sm}",
    minWidth: "{sizes.control.sm}",
    borderRadius: "{radii.md}",
  })
  set("calendar", "nextTrigger", {
    minHeight: "{sizes.control.sm}",
    minWidth: "{sizes.control.sm}",
    borderRadius: "{radii.md}",
  })
  sized("calendar", "md", "tableCellTrigger", {
    minHeight: "{sizes.control.sm}",
  })
  sized("calendar", "sm", "root", {
    width: "min(100%, calc(7 * {sizes.control.sm} + 16px))",
  })
  sized("calendar", "lg", "root", {
    width: "min(100%, calc(7 * {sizes.control.lg} + 32px))",
  })
  // Pagination is an outline active button, not a solid-primary selection.
  for (const slot of ["prevTrigger", "item", "nextTrigger"]) {
    set("pagination", slot, {
      border: "1px solid transparent",
      borderRadius: "{radii.lg}",
      boxShadow: "none",
      backgroundColor: "transparent",
      fontWeight: "medium",
      paddingInline: "10px",
      "&[aria-current=page]": {
        backgroundColor: "{colors.controlSurface}",
        borderColor: "{colors.hairline}",
        color: "{colors.foreground}",
        fontWeight: "medium",
      },
    })
  }
  set("pagination", "prevTrigger", { paddingInlineStart: "6px" })
  set("pagination", "nextTrigger", { paddingInlineEnd: "6px" })
  set("pagination", "root", { gap: "2px" })

  for (const family of ["menu", "combobox", "popover", "hover-card"]) {
    set(family, "content", {
      border: 0,
      borderRadius: "{radii.lg}",
      rounded: "lg",
      boxShadow: popupRing + ", {shadows.overlay}",
      _open: { animation: "rd-shadcn-enter 100ms ease-out" },
    })
  }
  set("menu", "item", {
    gap: "6px",
    padding: "4px 6px",
    borderRadius: "{radii.md}",
  })
  set("combobox", "control", {
    rounded: "lg",
    boxShadow: "none",
    bg: "controlSurface",
  })
  set("combobox", "input", { bg: "transparent", paddingInline: "10px" })
  set("combobox", "content", {
    // Kit mounts its list as this single popup; the official Base UI has
    // a separate list with a 72-spacing cap minus the 9-spacing input row.
    maxHeight: "min(252px,var(--available-height,252px))",
  })
  set("combobox", "item", { padding: "4px 32px 4px 6px", rounded: "md" })
  set("popover", "content", {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  })
  set("popover", "title", { fontWeight: "medium" })
  set("popover", "description", { marginBlockStart: 0 })
  set("popover", "body", { marginBlock: 0 })
  for (const family of ["popover", "hover-card"])
    sized(family, "md", "content", { padding: "10px" })
  set("tooltip", "content", {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
  })

  return { ...preset, theme }
}
