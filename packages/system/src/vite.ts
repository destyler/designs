import type { Plugin, ViteDevServer } from "vite"
import type { Config } from "./index.js"
import {
  styleId,
  generateIntegrationStylesheetAsync,
  resolveIntegrationConfig,
  type IntegrationOptions,
} from "./integration.js"
/** Explicit component selection for now. No source scanning or runtime injection. */
export function destyler(
  config?: Config,
  options?: IntegrationOptions,
): Plugin {
  const resolved = "\0" + styleId
  let root = process.cwd()
  let files: string[] = []
  let server: ViteDevServer | undefined
  return {
    name: "destyler:system",
    configResolved(vite) {
      root = vite.root
    },
    configureServer(vite) {
      server = vite
    },
    resolveId(source) {
      if (source === styleId) return resolved
    },
    async load(source) {
      if (source !== resolved) return
      const loaded = resolveIntegrationConfig(root, config, options)
      files = loaded.sources
      for (const file of files) {
        this?.addWatchFile?.(file)
        server?.watcher.add(file)
      }
      return generateIntegrationStylesheetAsync(
        root,
        loaded.config,
        options,
        (file) => {
          files.push(file)
          this?.addWatchFile?.(file)
          server?.watcher.add(file)
        },
      )
    },
    handleHotUpdate(ctx) {
      if (!files.includes(ctx.file)) return
      const module = ctx.server.moduleGraph.getModuleById(resolved)
      if (module) {
        ctx.server.moduleGraph.invalidateModule(module)
        return [module]
      }
    },
  }
}
export default destyler
