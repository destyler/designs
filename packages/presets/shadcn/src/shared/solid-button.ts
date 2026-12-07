import type { Style } from "@destyler-ui/system"
import { outlineButton } from "./nova.js"
export const solidButton: Style = {
  ...outlineButton,
  border: "1px solid transparent",
  backgroundColor: "{colors.primary}",
  color: "{colors.onPrimary}",
  _hover: {
    backgroundColor: "color-mix(in oklch,{colors.primary} 80%,transparent)",
    color: "{colors.onPrimary}",
  },
}
