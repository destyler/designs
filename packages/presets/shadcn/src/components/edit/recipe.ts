import type { Recipe } from "@destyler-ui/system"
import {
  label,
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

export const editRecipe = {
  slots: [
    "root",
    "label",
    "area",
    "preview",
    "input",
    "control",
    "editTrigger",
    "submitTrigger",
    "cancelTrigger",
  ],
  base: {
    root: grid,
    label,
    area: { minWidth: 0 },
    preview: {
      overflowWrap: "anywhere",
      "&[data-placeholder-shown]": { color: "secondary" },
    },
    input: { ...control, width: "min(22rem, 100%)" },
    control: flex,
    editTrigger: button,
    submitTrigger: primaryButton,
    cancelTrigger: button,
  },
  variants: {
    size: size("input", "editTrigger", "submitTrigger", "cancelTrigger"),
  },
  defaultVariants,
} satisfies Recipe
