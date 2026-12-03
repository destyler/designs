import { createSystem, definePlugin, type Config } from "@destyler-ui/system"
import plugin from "tailwindcss/plugin"
import { compile } from "@tailwindcss/node"
import { resolve } from "node:path"

const namespaces = {
  colors: ["colors"],
  sizes: ["width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"],
  spacing: ["spacing"],
  radii: ["borderRadius"],
  fonts: ["fontFamily"],
  fontSizes: ["fontSize"],
  fontWeights: ["fontWeight"],
  lineHeights: ["lineHeight"],
  zIndex: ["zIndex"],
  durations: ["transitionDuration"],
  easings: ["transitionTimingFunction"],
  opacity: ["opacity"],
  borderWidths: ["borderWidth"],
  aspectRatios: ["aspectRatio"],
  shadows: ["boxShadow"],
  breakpoints: ["screens"],
} as const

/** Share the resolved System theme with Tailwind's native utility compiler.
 *
 * Use config.theme.extend instead of a custom utility generator so Tailwind
 * keeps responsibility for candidates, variants, source scanning and overrides.
 * Values point straight to System variables rather than root-scoped aliases.
 */
export function pluginDestyler(config: Config) {
  const theme = createSystem(config).getTokenTheme()
  const extend: Record<string, Record<string, string>> = {}
  for (const [group, targets] of Object.entries(namespaces)) {
    const values = theme[group]
    if (!values) continue
    for (const target of targets) extend[target] = { ...values }
  }
  return plugin(() => {}, { theme: { extend } })
}

/** Reference the user's Tailwind v4 CSS entry (including @config and @utility). */
export function tailwindStyles(entry: string) {
  return definePlugin({
    name: "tailwind-styles",
    async compileAtomicCSS(css, context) {
      const path = resolve(context.root, entry)
      context.addWatchFile(path)
      const compiler = await compile(
        "@reference " + JSON.stringify(path) + ";\n" + css,
        {
          base: context.root,
          onDependency: context.addWatchFile,
        },
      )
      return compiler.build([])
    },
  })
}
export default pluginDestyler
