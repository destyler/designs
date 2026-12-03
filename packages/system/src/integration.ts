import { dirname, resolve } from "node:path"
import { loadConfigSync } from "unconfig"
import { createSystem, type Config, type GenerateOptions } from "./index.js"

/** The same import and CSS generator are used by every integration. */
export const styleId = "destyler.css"
export const legacyStyleId = "virtual:destyler.css"
export interface IntegrationOptions extends GenerateOptions {
  /** Relative to the bundler root/context. False explicitly disables discovery. */
  configFile?: string | false
}
export function resolveIntegrationConfig(
  root: string,
  inline?: Config,
  options?: IntegrationOptions,
) {
  if (inline) {
    if (typeof options?.configFile === "string")
      throw new Error("Pass inline config or configFile, not both")
    return { config: inline, sources: [] as string[] }
  }
  if (options?.configFile === false)
    return { config: {}, sources: [] as string[] }
  const source =
    typeof options?.configFile === "string"
      ? { files: resolve(root, options.configFile), extensions: [] }
      : {
          files: "destyler.config",
          extensions: ["ts", "mts", "cts", "js", "mjs", "cjs"],
        }
  const result = loadConfigSync<Config>({
    cwd: root,
    stopAt: dirname(root),
    sources: [source],
  })
  if (!result.config || !result.sources.length)
    throw new Error(
      "Destyler config not found in " +
        root +
        ". Create destyler.config.ts or pass inline configuration.",
    )
  return {
    config: result.config,
    sources: [...result.sources, ...(result.dependencies ?? [])],
  }
}
export function generateStylesheet(config: Config, options?: GenerateOptions) {
  return createSystem(config).generateCSS(options)
}
