import type { Preset } from "@destyler-ui/system"
import { createLiquidGlassTheme } from "./theme"

/** Opt in to the Liquid Glass material and layout for all Ready components. */
export function presetLiquidGlass(): Preset {
  return createLiquidGlassTheme()
}

export default presetLiquidGlass
