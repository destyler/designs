/** Native slot anatomy and visual axes for overlay/status components. */
const sized = {
  variants: { size: ["sm", "md", "lg"] },
  defaults: { size: "md" },
} as const

export const overlayContracts = {
  "floating-panel": {
    targets: { hint: ".rd-floating-panel-hint" },
    slots: [
      "trigger",
      "positioner",
      "content",
      "header",
      "dragTrigger",
      "title",
      "closeTrigger",
      "body",
      "hint",
    ],
    ...sized,
  },
  "hover-card": {
    targets: {
      root: ":scope",
      title: "[data-rd-slot=hover-title]",
      description: "[data-rd-slot=hover-description]",
    },
    slots: ["root", "trigger", "positioner", "content", "title", "description"],
    ...sized,
  },
  popover: {
    targets: { body: ".rd-popover-body" },
    slots: [
      "trigger",
      "positioner",
      "content",
      "arrow",
      "arrowTip",
      "title",
      "description",
      "closeTrigger",
      "body",
    ],
    ...sized,
  },
  "qr-code": {
    targets: { root: ":scope" },
    slots: ["root", "frame", "pattern"],
    variants: {},
    defaults: {},
  },
  signature: {
    targets: {
      root: ":scope",
      hint: ".rd-signature-hint",
      actions: ".rd-signature-actions",
      status: "[data-rd-slot=signature-status]",
    },
    slots: [
      "root",
      "label",
      "hint",
      "control",
      "guide",
      "segment",
      "segmentPath",
      "actions",
      "status",
      "clearTrigger",
    ],
    ...sized,
  },
  timer: {
    targets: { resetTrigger: "[data-rd-slot=timer-reset]" },
    slots: ["root", "area", "control", "actionTrigger", "resetTrigger"],
    ...sized,
  },
  toast: {
    targets: {
      region: '[data-scope="toast"][data-part="group"]',
      body: "[data-rd-slot=toast-body]",
    },
    slots: ["root", "title", "description", "closeTrigger", "region", "body"],
    ...sized,
  },
  tooltip: {
    targets: { root: ":scope" },
    slots: ["root", "trigger", "positioner", "content", "arrow", "arrowTip"],
    ...sized,
  },
  tour: {
    targets: {
      trigger: ".rd-tour-start",
      header: ".rd-tour-head",
      actions: ".rd-tour-actions",
      progress: '[data-scope="tour"][data-part="progress-text"]',
      backTrigger: "[data-rd-slot=tour-back]",
      nextTrigger: "[data-rd-slot=tour-next]",
    },
    slots: [
      "trigger",
      "header",
      "actions",
      "content",
      "progress",
      "closeTrigger",
      "title",
      "description",
      "backTrigger",
      "nextTrigger",
    ],
    ...sized,
  },
} as const
