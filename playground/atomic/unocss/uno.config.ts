import { defineConfig, presetWind3 } from "unocss"

export default defineConfig({
  presets: [presetWind3()],
  theme: { colors: { workspace: "#4338ca" } },
  rules: [["brand-tracking", { "letter-spacing": "0.025em" }]],
  shortcuts: {
    "workspace-trigger":
      "flex items-center justify-between w-full h-12 gap-3 rounded-xl px-4 bg-workspace text-white text-base border-0 font-semibold cursor-pointer brand-tracking hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-indigo-500",
  },
})
