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

export const fileUploadRecipe = {
  slots: [
    "root",
    "label",
    "trigger",
    "itemGroup",
    "item",
    "itemName",
    "itemDeleteTrigger",
    "status",
  ],
  base: {
    root: { ...grid, justifyItems: "start" },
    label,
    trigger: primaryButton,
    itemGroup: {
      display: "grid",
      width: "100%",
      gap: "xs",
      p: 0,
      margin: 0,
      listStyle: "none",
    },
    item: { ...flex, justifyContent: "space-between" },
    itemName: { minWidth: 0, overflowWrap: "anywhere" },
    itemDeleteTrigger: button,
    status: { ...helper, minWidth: 0 },
  },
  variants: { size: size("trigger", "itemDeleteTrigger") },
  defaultVariants,
} satisfies Recipe
