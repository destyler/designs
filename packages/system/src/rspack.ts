import type { Compiler, RspackPluginInstance } from "@rspack/core"
import type { Config } from "./index.js"
import type { IntegrationOptions } from "./integration.js"
import { createStylesheetFile } from "./materialize.js"
const name = "destyler:system"
export function destyler(
  config?: Config,
  options?: IntegrationOptions,
): RspackPluginInstance {
  return {
    apply(compiler: Compiler) {
      const file = createStylesheetFile(
        compiler.context,
        compiler.options.output.path ?? "",
        config,
        options,
      )
      new compiler.rspack.NormalModuleReplacementPlugin(
        /^virtual:destyler\.css$/,
        file.path,
      ).apply(compiler)
      compiler.hooks.thisCompilation.tap(name, (compilation) => {
        for (const source of file.sources)
          compilation.fileDependencies.add(source)
      })
      compiler.hooks.beforeRun.tapPromise(name, async () => {
        await file.refresh()
      })
      compiler.hooks.watchRun.tapPromise(name, async () => {
        if (await file.refresh())
          compiler.modifiedFiles = new Set([
            ...(compiler.modifiedFiles ?? []),
            file.path,
          ])
      })
    },
  }
}
export default destyler
