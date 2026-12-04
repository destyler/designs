import unoConfig from "./unocss/uno.config.ts?raw"
import unoDesign from "./unocss/destyler.config.ts?raw"
import tailwindConfig from "./tailwind/app.css?raw"
import tailwindDesign from "./tailwind/destyler.config.ts?raw"

export default {
  title: "CSS Engines/Atomic Components",
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
}

function engineStory(name: string, engine: string, source: string) {
  return {
    parameters: {
      docs: {
        story: { height: "480px" },
        description: {
          story:
            "A separate Vite application using the native CSS engine and Destyler System. No visual preset is imported.",
        },
        source: { code: source, type: "code", language: "ts" },
      },
    },
    render: () => {
      const iframe = document.createElement("iframe")
      iframe.title = name + " atomic component demo"
      iframe.src = "./atomic-engines/" + engine + "/index.html"
      iframe.style.cssText =
        "display:block;width:100%;height:470px;border:0;background:white;"
      return iframe
    },
  }
}

export const UnoCSS = engineStory(
  "UnoCSS",
  "unocss",
  "// destyler.config.ts\n" + unoDesign + "\n// uno.config.ts\n" + unoConfig,
)
export const Tailwind = engineStory(
  "Tailwind CSS",
  "tailwind",
  "// destyler.config.ts\n" +
    tailwindDesign +
    "\n/* app.css */\n" +
    tailwindConfig,
)
