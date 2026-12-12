import type { Recipe } from "@destyler-ui/system"
import { comboboxRecipe } from "../combobox"

const { root, label, control, input, content, item, empty, description } =
  comboboxRecipe.base

/** Free-text suggestions share the input vocabulary, without a selection trigger. */
export const autocompleteRecipe = {
  slots: [
    "root",
    "label",
    "control",
    "input",
    "anchor",
    "positioner",
    "content",
    "item",
    "itemText",
    "empty",
    "description",
  ],
  base: {
    root,
    label,
    control,
    input,
    content,
    item,
    empty,
    description,
    itemText: {
      minWidth: 0,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
    },
    anchor: { position: "relative", minWidth: 0 },
    positioner: {
      ...comboboxRecipe.base.positioner,
      position: "absolute",
      insetInline: 0,
      insetBlockStart: "calc(100% + 6px)",
      zIndex: "dropdown",
      maxInlineSize: "none",
      "&[data-placement=top]": {
        insetBlockStart: "auto",
        insetBlockEnd: "calc(100% + 6px)",
      },
    },
  },
  variants: {
    size: {
      sm: { input: comboboxRecipe.variants.size.sm.input },
      md: { input: comboboxRecipe.variants.size.md.input },
      lg: { input: comboboxRecipe.variants.size.lg.input },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
