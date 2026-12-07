/** Layout component contracts shared by all four UI adapters. */
export const layoutContracts = {
  "aspect-ratio": {
    targets: { root: ":scope" },
    slots: ["root", "content"],
    variants: {},
    defaults: {},
  },
  avatar: {
    targets: {
      root: ":scope",
      image: '[data-scope="image"][data-part="image"]',
      fallback: '[data-scope="image"][data-part="fallback"]',
      dot: ".rd-avatar-dot",
    },
    slots: ["root", "image", "fallback", "dot"],
    variants: { size: ["sm", "md", "lg"] },
    defaults: { size: "md" },
  },
  "avatar-group": {
    targets: {
      root: ":scope",
      count: ".rd-avatar-group-count",
    },
    slots: ["root", "count"],
    variants: { size: ["sm", "md", "lg"] },
    defaults: { size: "md" },
  },
  breadcrumbs: {
    targets: {},
    slots: ["root", "list", "item", "separator", "link"],
    variants: { size: ["sm", "md", "lg"] },
    defaults: { size: "md" },
  },
  carousel: {
    targets: { root: ":scope", status: ".rd-carousel-status" },
    slots: [
      "root",
      "itemGroup",
      "item",
      "control",
      "prevTrigger",
      "indicatorGroup",
      "indicator",
      "nextTrigger",
      "status",
    ],
    variants: { size: ["sm", "md", "lg"] },
    defaults: { size: "md" },
  },
  fieldset: {
    targets: { root: ":scope", description: ".rd-description" },
    slots: ["root", "legend", "description"],
    variants: { size: ["sm", "md", "lg"] },
    defaults: { size: "md" },
  },
  label: {
    targets: { root: ":scope" },
    slots: ["root"],
    variants: { size: ["sm", "md", "lg"] },
    defaults: { size: "md" },
  },
  separator: {
    targets: { root: ":scope" },
    slots: ["root"],
    variants: { orientation: ["horizontal", "vertical"] },
    defaults: { orientation: "horizontal" },
  },
  "scroll-area": {
    targets: { root: ":scope" },
    slots: ["root", "viewport", "content", "scrollbar", "thumb", "corner"],
    variants: {},
    defaults: {},
  },
  splitter: {
    targets: { root: ":scope" },
    slots: ["root", "panel", "resizeTrigger"],
    variants: { orientation: ["horizontal", "vertical"] },
    defaults: { orientation: "horizontal" },
  },
} as const
