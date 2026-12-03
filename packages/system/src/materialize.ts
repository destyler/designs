import { createHash, randomUUID } from "node:crypto"
import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  renameSync,
  rmSync,
} from "node:fs"
import { join } from "node:path"
import type { Config } from "./index.js"
import {
  generateIntegrationStylesheetAsync,
  resolveIntegrationConfig,
  type IntegrationOptions,
} from "./integration.js"

/** A normal CSS file lets Webpack-family tools use their own extraction and CSS loaders. */
export function createStylesheetFile(
  context: string,
  identity: string,
  inline?: Config,
  options?: IntegrationOptions,
) {
  let loaded = resolveIntegrationConfig(context, inline, options)
  const dir = join(context, "node_modules", ".cache", "destyler")
  mkdirSync(dir, { recursive: true })
  const name =
    createHash("sha256")
      .update(identity + "\0" + loaded.sources.join("\0"))
      .digest("hex") + ".css"
  const path = join(dir, name)
  function write(next: string) {
    let previous: string | undefined
    try {
      previous = readFileSync(path, "utf8")
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error
    }
    if (previous === next) return false
    const tmp = path + "." + randomUUID() + ".tmp"
    try {
      writeFileSync(tmp, next, { flag: "wx" })
      renameSync(tmp, path)
    } finally {
      rmSync(tmp, { force: true })
    }
    return true
  }
  return {
    path,
    get sources() {
      return loaded.sources
    },
    async refresh() {
      loaded = resolveIntegrationConfig(context, inline, options)
      const css = await generateIntegrationStylesheetAsync(
        context,
        loaded.config,
        options,
        (file) => loaded.sources.push(file),
      )
      return write(css)
    },
  }
}
