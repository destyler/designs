import { createSystem, definePlugin, type Config } from "@destyler-ui/system"
import {
  createGenerator,
  expandVariantGroup,
  type UserConfig,
  type Preset,
  type Rule,
} from "unocss"
import { loadConfig } from "@unocss/config"
import { transformDirectives } from "@unocss/transformer-directives"
import MagicString from "magic-string"

type Colors = { [key: string]: string | Colors }

/** Destyler owns its theme bridge, not the user's utility preset. */
export interface DestylerUnoTheme {
  destyler?: Record<string, Record<string, string>>
  colors?: Colors
  backgroundColor?: Colors
  textColor?: Colors
  borderColor?: Colors
  [key: string]: unknown
}

/** Native palette objects preserve the utility preset's existing color scales. */
function nativeColors(tokens?: Record<string, string>): Colors | undefined {
  if (!tokens) return undefined
  const colors: Colors = {}
  for (const [alias, value] of Object.entries(tokens)) {
    const path = alias.split("-")
    // A hyphenated alias need not correspond to nested JSON keys: retain it
    // flat if transforming it could introduce an unsafe object property.
    if (
      path.some(
        (part) =>
          !part || ["__proto__", "constructor", "prototype"].includes(part),
      )
    ) {
      colors[alias] = value
      continue
    }
    let target = colors
    for (const segment of path.slice(0, -1)) {
      const previous = Object.hasOwn(target, segment)
        ? target[segment]
        : undefined
      if (typeof previous !== "object")
        target[segment] = previous ? { DEFAULT: previous } : {}
      target = target[segment] as Colors
    }
    const leaf = path.at(-1)!
    const previous = Object.hasOwn(target, leaf) ? target[leaf] : undefined
    // Named colors may already have a native scale (e.g. red.500);
    // DEFAULT adds the Destyler's base red without deleting that scale.
    target[leaf] =
      typeof previous === "object" || !/^\d+$/.test(leaf)
        ? { ...(typeof previous === "object" ? previous : {}), DEFAULT: value }
        : value
  }
  return colors
}

function resolveColor(
  colors: Colors | undefined,
  alias: string,
): string | undefined {
  if (!colors) return undefined
  // UnoCSS's native theme supports direct aliases and nested palettes.
  const key = alias.replace(/-([a-z])/g, (_, char: string) =>
    char.toUpperCase(),
  )
  let value = colors[key] ?? colors[alias]
  if (value === undefined) {
    let path: Colors | string = colors
    for (const segment of alias.split("-")) {
      if (typeof path !== "object" || !Object.hasOwn(path, segment))
        return undefined
      path = path[segment]
    }
    value = path
  }
  const color = typeof value === "object" ? value.DEFAULT : value
  return typeof color === "string" ? color : undefined
}

/** An additive native UnoCSS preset. Keep your preferred utility preset installed. */
export function presetDestyler<Theme extends object = object>(
  config: Config,
): Preset<Theme> {
  const tokens = createSystem(config).getTokenTheme()
  const theme: DestylerUnoTheme = {
    colors: nativeColors(tokens.colors),
    spacing:
      tokens.spacing || tokens.sizes
        ? {
            ...Object.fromEntries(
              Object.entries(tokens.spacing ?? {}).map(([name, value]) => [
                "space-" + name,
                value,
              ]),
            ),
            ...tokens.sizes,
            ...tokens.spacing,
          }
        : undefined,
    borderRadius: tokens.radii,
    width: tokens.sizes,
    height: tokens.sizes,
    minWidth: tokens.sizes,
    minHeight: tokens.sizes,
    maxWidth: tokens.sizes,
    maxHeight: tokens.sizes,
    inlineSize: tokens.sizes,
    blockSize: tokens.sizes,
    minInlineSize: tokens.sizes,
    minBlockSize: tokens.sizes,
    maxInlineSize: tokens.sizes,
    maxBlockSize: tokens.sizes,
    fontFamily: tokens.fonts,
    fontSize: tokens.fontSizes,
    fontWeight: tokens.fontWeights,
    lineHeight: tokens.lineHeights,
    boxShadow: tokens.shadows,
    zIndex: tokens.zIndex,
    lineWidth: tokens.borderWidths,
    ringWidth: tokens.borderWidths,
    duration: tokens.durations,
    easing: tokens.easings,
    breakpoints: tokens.breakpoints,
    // Native preset families use different theme namespaces. Supply both
    // additive forms; the selected preset decides which it consumes.
    font: tokens.fonts,
    radius: tokens.radii,
    leading: tokens.lineHeights,
    ease: tokens.easings,
    shadow: tokens.shadows,
    breakpoint: tokens.breakpoints,
    text: tokens.fontSizes
      ? Object.fromEntries(
          Object.entries(tokens.fontSizes).map(([name, fontSize]) => [
            name,
            { fontSize },
          ]),
        )
      : undefined,
    destyler: tokens,
  }
  return {
    name: "destyler",
    // Do not override any native preset/theme key with undefined if no tokens exist.
    theme: Object.fromEntries(
      Object.entries(theme).filter(([, value]) => value !== undefined),
    ) as Theme,
    // Wind3 does not expose theme keys for these properties. Use ordinary
    // UnoCSS native rules for the finite token aliases (which are also
    // enumerated by its own autocomplete).
    rules: [
      // Wind3 normally treats an opaque CSS variable as an unparseable
      // color and silently drops /50. Apply alpha only to unchanged
      // Destyler token references, otherwise defer to native UnoCSS.
      [
        /^(bg|text|border)-(.+)\/(\d{1,3})$/,
        ([, prefix, alias, opacity], { theme: resolvedTheme }) => {
          const theme = resolvedTheme as DestylerUnoTheme
          const percentage = Number(opacity)
          if (percentage > 100) return
          const namespace =
            prefix === "bg"
              ? "backgroundColor"
              : prefix === "text"
                ? "textColor"
                : "borderColor"
          const property =
            prefix === "bg"
              ? "background-color"
              : prefix === "text"
                ? "color"
                : "border-color"
          const color =
            resolveColor(theme[namespace], alias) ??
            resolveColor(theme.colors, alias)
          const reference =
            tokens.colors?.[alias] ??
            tokens.colors?.[
              alias.replace(/-([a-z])/g, (_, char: string) =>
                char.toUpperCase(),
              )
            ]
          if (color && color === reference)
            return {
              [property]: `color-mix(in oklch, ${color} ${percentage}%, transparent)`,
            }
        },
      ],

      ...Object.entries(tokens.opacity ?? {}).flatMap<Rule<Theme>>(
        ([name, value]) => [
          [`opacity-${name}`, { opacity: value }],
          [`op-${name}`, { opacity: value }],
        ],
      ),
      ...Object.entries(tokens.aspectRatios ?? {}).flatMap<Rule<Theme>>(
        ([name, value]) => [
          [`aspect-${name}`, { "aspect-ratio": value }],
          [`aspect-ratio-${name}`, { "aspect-ratio": value }],
        ],
      ),
    ],
  }
}

/** Use the project's own UnoCSS config (or pass one explicitly). */
export function unocssStyles<Theme extends object = object>(
  config?: string | UserConfig<Theme>,
) {
  return definePlugin({
    name: "unocss-styles",
    async compileAtomicCSS(css, context) {
      const loaded = await loadConfig(
        context.root,
        config as string | UserConfig | undefined,
      )
      for (const file of [...loaded.sources, ...(loaded.dependencies ?? [])])
        context.addWatchFile(file)
      const uno = await createGenerator(loaded.config)
      // The native directive transformer may silently ignore unknown tokens in
      // a mixed expression. Validate through the same native token parser.
      const tokens = new Set(
        context.styles.flatMap((style) =>
          expandVariantGroup(style)
            .split(/\s+/g)
            .filter(Boolean)
            .map((token) => token.replace(/\\/, "")),
        ),
      )
      for (const token of tokens)
        if (!(await uno.parseToken(token, "-"))?.length)
          throw new Error("Unknown UnoCSS atomic utility: " + token)
      const code = new MagicString(css)
      await transformDirectives(
        code,
        uno,
        { throwOnMissing: true },
        "destyler.css",
      )
      // Wind4 emits theme variables on demand. Include just its native theme
      // layer so strings need not appear in source scanning or a safelist.
      // Do not inject native reset or global utility classes.
      const generated = await uno.generate(tokens, { preflights: true })
      const theme = generated.layers.includes("theme")
        ? generated.getLayer("theme")
        : ""
      return theme + "\n" + code.toString()
    },
  })
}
export default presetDestyler
