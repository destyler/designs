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
    content: {
      ...content,
      "--rd-autocomplete-natural-cap": "280px",
      "--rd-autocomplete-popup-inset": "6px",
      maxHeight:
        "max(0px, min(var(--rd-autocomplete-natural-cap), calc(var(--available-height, 286px) - var(--rd-autocomplete-popup-inset))))",
    },
    item,
    empty: {
      ...empty,
      maxBlockSize: "var(--available-height,none)",
      overflow: "auto",
      overflowWrap: "anywhere",
    },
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
      "&[data-position-strategy=fixed]": {
        position: "fixed",
        inset: "auto",
        insetInline: "auto",
        insetBlock: "auto",
        left: "var(--rd-autocomplete-left)",
        top: "var(--rd-autocomplete-top)",
        width: "var(--rd-autocomplete-width)",
        "&[data-placement=top]": { transform: "translateY(-100%)" },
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
