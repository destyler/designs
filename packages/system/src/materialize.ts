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
  generateIntegrationStylesheet,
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
  let css = generateIntegrationStylesheet(context, loaded.config, options)
  const dir = join(context, "node_modules", ".cache", "destyler")
  mkdirSync(dir, { recursive: true })
  const name =
    createHash("sha256")
      .update(identity + "\0" + css)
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
  write(css)
  return {
    path,
    get sources() {
      return loaded.sources
    },
    refresh() {
      loaded = resolveIntegrationConfig(context, inline, options)
      css = generateIntegrationStylesheet(context, loaded.config, options)
      return write(css)
    },
  }
}
