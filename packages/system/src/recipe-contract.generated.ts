// Generated from packages/shared/component-api.ts. Run npm run generate:recipes.
export const readyRecipeContracts = {
  checkbox: {
    slots: ["root", "control", "indicator", "label", "description", "error"],
    variants: { size: ["sm", "md", "lg"], variant: ["solid", "outline"] },
    defaults: { size: "md", variant: "solid" },
  },
  select: {
    slots: [
      "root",
      "control",
      "trigger",
      "valueText",
      "indicator",
      "label",
      "positioner",
      "content",
      "item",
      "itemText",
      "itemIndicator",
      "description",
      "empty",
      "error",
    ],
    variants: { size: ["sm", "md", "lg"], variant: ["outline", "filled"] },
    defaults: { size: "md", variant: "outline" },
  },
  switch: {
    slots: ["root", "control", "thumb", "label", "description", "error"],
    variants: { size: ["sm", "md", "lg"] },
    defaults: { size: "md" },
  },
  dialog: {
    slots: [
      "trigger",
      "backdrop",
      "positioner",
      "content",
      "title",
      "description",
      "body",
      "closeTrigger",
    ],
    variants: { size: ["sm", "md", "lg"] },
    defaults: { size: "md" },
  },
} as const
