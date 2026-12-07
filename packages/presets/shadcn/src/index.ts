import type { Preset } from "@destyler-ui/system"
import { applyNovaStyles } from "./nova.js"
import { createShadcnTheme } from "./theme.js"

/** Shadcn Base Nova is the current official documentation style; New York remains opt-in. */
export function presetShadcn(
  options: { style?: "nova" | "new-york" } = {},
): Preset {
  const preset = createShadcnTheme()
  return options.style === "new-york" ? preset : applyNovaStyles(preset)
}

export default presetShadcn
