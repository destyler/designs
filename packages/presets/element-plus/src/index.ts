import type { Preset } from "@destyler-ui/system"
import { createElementPlusTheme } from "./theme"

export function presetElementPlus(): Preset {
  return createElementPlusTheme()
}

export default presetElementPlus
