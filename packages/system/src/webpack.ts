import type {
  Compilation,
  NormalModuleFactory,
  WebpackPluginInstance,
} from "webpack"
import type { Config } from "./index.js"
import type { IntegrationOptions } from "./integration.js"
import { createStylesheetFile } from "./materialize.js"
const name = "destyler:system"
export function destyler(
  config?: Config,
  options?: IntegrationOptions,
): WebpackPluginInstance {
  return {
    apply(compiler) {
      const file = createStylesheetFile(
        compiler.context,
        compiler.options.output.path ?? "",
        config,
        options,
      )
      new compiler.webpack.NormalModuleReplacementPlugin(
        /^virtual:destyler\.css$/,
        file.path,
      ).apply(compiler)
      compiler.hooks.thisCompilation.tap(name, (compilation) => {
        for (const source of file.sources)
          compilation.fileDependencies.add(source)
      })
      // Webpack 5.113 lazily registers native CSS dependency templates when a
      // module is prepared. A watch compilation can reuse the CSS module from
      // cache without preparing it, including data-URL icon dependencies.
      // Prepare the native CSS type before entry processing in every compilation.
      if (compiler.options.experiments.css) {
        const factories = new WeakMap<Compilation, NormalModuleFactory>()
        compiler.hooks.compilation.tap(
          name,
          (compilation, { normalModuleFactory }) => {
            factories.set(compilation, normalModuleFactory)
          },
        )
        compiler.hooks.make.tapPromise(
          { name, stage: -1000 },
          async (compilation) => {
            await factories
              .get(compilation)
              ?.hooks.prepareModuleType.get("css/auto")
              ?.promise()
          },
        )
      }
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
