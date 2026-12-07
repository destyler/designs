import type { Preset } from "@destyler-ui/system"
import { createShadcnTheme } from "./theme.js"

export function presetShadcn(): Preset {
  return createShadcnTheme()
}

export default presetShadcn
