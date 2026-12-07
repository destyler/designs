import type { Recipe } from "@destyler-ui/system"
import {
  label,
  helper,
  focus,
  disabled,
  control,
  button,
  primaryButton,
  grid,
  flex,
  size,
  defaultVariants,
} from "../../shared/form.js"

export const clipboardRecipe = {
  slots: ["root", "label", "control", "input", "copyTrigger", "status"],
  base: {
    root: grid,
    label,
    control: flex,
    input: { ...control, flex: "1 1 12ch" },
    copyTrigger: {
      ...primaryButton,
      '&[aria-disabled="true"]': { cursor: "wait" },
    },
    status: helper,
  },
  variants: { size: size("input", "copyTrigger") },
  defaultVariants,
} satisfies Recipe
