import type { Recipe, Style } from "@destyler-ui/system"

const focus: Style = {
  outline: "2px solid transparent",
  outlineOffset: "2px",
  borderColor: "{colors.ring}",
  boxShadow: "0 0 0 3px {colors.ringHalf}",
  _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
}
const disabled: Style = { opacity: "{opacity.disabled}", cursor: "not-allowed" }
const button: Style = {
  boxSizing: "border-box",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minWidth: 0,
  maxWidth: "100%",
  border: "1px solid {colors.hairline}",
  borderRadius: "{radii.md}",
  boxShadow: "{shadows.control}",
  background: "{colors.surface}",
  color: "{colors.foreground}",
  paddingInline: "{spacing.md}",
  paddingBlock: "{spacing.xs}",
  cursor: "pointer",
  fontWeight: "{fontWeights.medium}",
  fontFamily: "{fonts.body}",
  overflowWrap: "anywhere",
  _focusVisible: focus,
  _disabled: disabled,
}
const primaryButton: Style = {
  ...button,
  borderColor: "{colors.primary}",
  color: "{colors.onPrimary}",
  background: "{colors.primary}",
}
const panel: Style = {
  boxSizing: "border-box",
  border: "1px solid {colors.hairline}",
  borderRadius: "{radii.md}",
  background: "{colors.popover}",
  color: "{colors.popoverForeground}",
  boxShadow: "{shadows.overlay}",
  fontFamily: "{fonts.body}",
  overflowWrap: "anywhere",
}
const muted: Style = {
  color: "{colors.secondary}",
  fontSize: "{fontSizes.md}",
  lineHeight: "{lineHeights.normal}",
}
const height = (size: "sm" | "md" | "lg"): Style => ({
  minBlockSize: "{sizes.control." + size + "}",
  fontSize: "{fontSizes." + size + "}",
})
const sizing = (size: "sm" | "md" | "lg"): Style => ({
  padding: "{spacing." + size + "}",
  fontSize: "{fontSizes." + size + "}",
})
export const overlayRecipes = {
  "floating-panel": {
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
    base: {
      trigger: primaryButton,
      positioner: { position: "fixed !important", zIndex: "{zIndex.overlay}" },
      content: {
        ...panel,
        position: "relative !important",
        maxInlineSize: "calc(100vw - 16px)",
        maxBlockSize: "calc(100dvh - 16px)",
        overflow: "auto",
        overscrollBehavior: "contain",
        _focusVisible: { ...focus, outlineOffset: "-2px" },
      },
      header: { display: "flex", alignItems: "start", gap: "{spacing.sm}" },
      dragTrigger: { flex: 1, minInlineSize: 0 },
      title: {
        margin: 0,
        paddingBlock: "{spacing.xs}",
        fontSize: "{fontSizes.lg}",
        fontWeight: "{fontWeights.semibold}",
      },
      closeTrigger: button,
      body: { minInlineSize: 0, overflowWrap: "anywhere" },
      hint: { ...muted, marginBlock: "{spacing.xs} {spacing.sm}" },
    },
    variants: {
      size: {
        sm: {
          trigger: height("sm"),
          closeTrigger: height("sm"),
          content: sizing("sm"),
        },
        md: {
          trigger: height("md"),
          closeTrigger: height("md"),
          content: sizing("md"),
        },
        lg: {
          trigger: height("lg"),
          closeTrigger: height("lg"),
          content: sizing("lg"),
        },
      },
    },
    defaultVariants: { size: "md" },
  },
  "hover-card": {
    slots: ["root", "trigger", "positioner", "content", "title", "description"],
    base: {
      root: { display: "inline-block", maxInlineSize: "100%" },
      trigger: {
        color: "{colors.primary}",
        textDecoration: "underline",
        textUnderlineOffset: ".16em",
        _focusVisible: focus,
      },
      positioner: { display: "block", zIndex: "{zIndex.modal}" },
      content: {
        ...panel,
        zIndex: "{zIndex.modal}",
        transformOrigin: "var(--transform-origin,center)",
        outline: "none",
        _open: { animation: "rd-shadcn-enter 150ms ease-out" },
        _reducedMotion: { animation: "none" },
        gap: "{spacing.xs}",
        maxInlineSize: "100%",
        lineHeight: "{lineHeights.normal}",
        "&:not([hidden])": { display: "grid" },
      },
      title: { fontWeight: "{fontWeights.semibold}" },
      description: { color: "{colors.secondary}" },
    },
    variants: {
      size: {
        sm: {
          content: {
            ...sizing("sm"),
            inlineSize: "min(15rem, calc(100vw - 24px))",
          },
        },
        md: {
          content: {
            ...sizing("md"),
            inlineSize: "min(16rem, calc(100vw - 24px))",
            padding: "16px",
          },
        },
        lg: {
          content: {
            ...sizing("lg"),
            inlineSize: "min(22rem, calc(100vw - 24px))",
          },
        },
      },
    },
    defaultVariants: { size: "md" },
  },
  popover: {
    slots: [
      "trigger",
      "positioner",
      "content",
      "title",
      "description",
      "closeTrigger",
      "body",
    ],
    base: {
      trigger: button,
      positioner: { zIndex: "{zIndex.modal}" },
      content: {
        ...panel,
        zIndex: "{zIndex.modal}",
        transformOrigin: "var(--transform-origin,center)",
        outline: "none",
        _open: { animation: "rd-shadcn-enter 150ms ease-out" },
        _reducedMotion: { animation: "none" },
        maxBlockSize: "min(26rem, var(--available-height, calc(100vh - 2rem)))",
        overflow: "auto",
      },
      title: { fontWeight: "{fontWeights.semibold}" },
      description: { ...muted, marginBlockStart: "{spacing.xs}" },
      closeTrigger: button,
      body: { marginBlock: "{spacing.sm}", minInlineSize: 0 },
    },
    variants: {
      size: {
        sm: {
          trigger: height("sm"),
          closeTrigger: height("sm"),
          content: {
            ...sizing("sm"),
            inlineSize:
              "min(16rem, max(0px, var(--available-width, calc(100vw - 2rem))))",
          },
        },
        md: {
          trigger: height("md"),
          closeTrigger: height("md"),
          content: {
            ...sizing("md"),
            padding: "16px",
            inlineSize:
              "min(18rem, max(0px, var(--available-width, calc(100vw - 2rem))))",
          },
        },
        lg: {
          trigger: height("lg"),
          closeTrigger: height("lg"),
          content: {
            ...sizing("lg"),
            inlineSize:
              "min(24rem, max(0px, var(--available-width, calc(100vw - 2rem))))",
          },
        },
      },
    },
    defaultVariants: { size: "md" },
  },
  "qr-code": {
    slots: ["root", "frame", "pattern"],
    base: {
      // Machine-readable QR contrast intentionally remains theme-independent.
      root: { minInlineSize: 0, maxInlineSize: "100%" },
      frame: {
        display: "block",
        maxInlineSize: "100%",
        blockSize: "auto",
        backgroundColor: "#fff",
        forcedColorAdjust: "none",
      },
      pattern: { fill: "#111827" },
    },
    variants: {},
    defaultVariants: {},
  },
  signature: {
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
    base: {
      root: { display: "grid", gap: "{spacing.sm}", minInlineSize: 0 },
      label: {
        fontSize: "{fontSizes.md}",
        fontWeight: "{fontWeights.semibold}",
      },
      hint: { ...muted, margin: 0 },
      control: {
        position: "relative",
        boxSizing: "border-box",
        minInlineSize: 0,
        overflow: "hidden",
        border: "1px solid {colors.hairline}",
        borderRadius: "{radii.md}",
        background: "{colors.surface}",
        color: "{colors.foreground}",
        cursor: "crosshair",
        "&[data-disabled]": {
          cursor: "not-allowed",
          touchAction: "auto !important",
        },
      },
      guide: {
        position: "absolute",
        insetInline: "{spacing.md}",
        insetBlockEnd: "2rem",
        borderBlockEnd: "1px dashed {colors.outline}",
        pointerEvents: "none",
      },
      segment: { pointerEvents: "none" },
      segmentPath: { color: "{colors.foreground}" },
      actions: {
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "{spacing.sm}",
      },
      status: { ...muted, margin: 0 },
      clearTrigger: button,
    },
    variants: {
      size: {
        sm: {
          root: { inlineSize: "min(24rem, 100%)" },
          control: { blockSize: "9rem" },
          clearTrigger: height("sm"),
        },
        md: {
          root: { inlineSize: "min(32rem, 100%)" },
          control: { blockSize: "12rem" },
          clearTrigger: height("md"),
        },
        lg: {
          root: { inlineSize: "min(40rem, 100%)" },
          control: { blockSize: "15rem" },
          clearTrigger: height("lg"),
        },
      },
    },
    defaultVariants: { size: "md" },
  },
  timer: {
    slots: ["root", "area", "control", "actionTrigger", "resetTrigger"],
    base: {
      root: {
        display: "grid",
        justifyItems: "start",
        gap: "{spacing.md}",
        fontFamily: "{fonts.body}",
        color: "{colors.foreground}",
      },
      area: {
        maxInlineSize: "100%",
        fontVariantNumeric: "tabular-nums",
        fontWeight: "{fontWeights.semibold}",
        overflowWrap: "anywhere",
      },
      control: { display: "flex", flexWrap: "wrap", gap: "{spacing.sm}" },
      actionTrigger: primaryButton,
      resetTrigger: button,
    },
    variants: {
      size: {
        sm: {
          area: { fontSize: "1rem" },
          actionTrigger: height("sm"),
          resetTrigger: height("sm"),
        },
        md: {
          area: { fontSize: "1.25rem" },
          actionTrigger: height("md"),
          resetTrigger: height("md"),
        },
        lg: {
          area: { fontSize: "1.5rem" },
          actionTrigger: height("lg"),
          resetTrigger: height("lg"),
        },
      },
    },
    defaultVariants: { size: "md" },
  },
  toast: {
    slots: ["root", "title", "description", "closeTrigger", "region", "body"],
    base: {
      region: { zIndex: "{zIndex.toast} !important" },
      root: {
        ...panel,
        borderRadius: "{radii.lg}",
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) auto",
        alignItems: "start",
        gap: "{spacing.md}",
        inlineSize: "100%",
        transform: "translate(var(--x,0px), var(--y,0px))",
        opacity: "var(--opacity,1)",
        zIndex: "var(--z-index,1)",
        "&[data-type=success]": {
          borderInlineStart: "3px solid {colors.primary}",
        },
        "&[data-state=closed]": { visibility: "hidden" },
      },
      title: { fontWeight: "{fontWeights.semibold}", overflowWrap: "anywhere" },
      description: { ...muted, overflowWrap: "anywhere" },
      closeTrigger: {
        boxSizing: "border-box",
        minInlineSize: "32px",
        padding: "{spacing.xs}",
        border: 0,
        borderRadius: "{radii.sm}",
        background: "transparent",
        color: "inherit",
        cursor: "pointer",
        _focusVisible: focus,
      },
      body: { minInlineSize: 0, overflowWrap: "anywhere" },
    },
    variants: {
      size: {
        sm: {
          region: { inlineSize: "min(18rem, calc(100vw - 2rem))" },
          root: sizing("sm"),
          closeTrigger: height("sm"),
        },
        md: {
          region: { inlineSize: "min(22rem, calc(100vw - 2rem))" },
          root: sizing("md"),
          closeTrigger: height("md"),
        },
        lg: {
          region: { inlineSize: "min(26rem, calc(100vw - 2rem))" },
          root: sizing("lg"),
          closeTrigger: height("lg"),
        },
      },
    },
    defaultVariants: { size: "md" },
  },
  tooltip: {
    slots: ["root", "trigger", "positioner", "content"],
    base: {
      root: { display: "inline-block" },
      trigger: button,
      positioner: { zIndex: "{zIndex.modal}" },
      content: {
        ...panel,
        zIndex: "{zIndex.modal}",
        transformOrigin: "var(--transform-origin,center)",
        outline: "none",
        _open: { animation: "rd-shadcn-enter 150ms ease-out" },
        _reducedMotion: { animation: "none" },
        background: "{colors.foreground}",
        color: "{colors.surface}",
        border: 0,
        boxShadow: "none",
        lineHeight: "16px",
        width: "fit-content",
        textWrap: "balance",
        borderRadius: "{radii.md}",
      },
    },
    variants: {
      size: {
        sm: {
          trigger: height("sm"),
          content: {
            fontSize: "{fontSizes.sm}",
            padding: "4px 8px",
            maxInlineSize:
              "min(16rem, calc(100vw - 1rem), var(--available-width, 100vw))",
          },
        },
        md: {
          trigger: height("md"),
          content: {
            fontSize: "{fontSizes.sm}",
            padding: "6px 12px",
            maxInlineSize:
              "min(20rem, calc(100vw - 1rem), var(--available-width, 100vw))",
          },
        },
        lg: {
          trigger: height("lg"),
          content: {
            fontSize: "{fontSizes.md}",
            padding: "8px 16px",
            maxInlineSize:
              "min(24rem, calc(100vw - 1rem), var(--available-width, 100vw))",
          },
        },
      },
    },
    defaultVariants: { size: "md" },
  },
  tour: {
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
    base: {
      trigger: button,
      header: {
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: "{spacing.md}",
        justifyContent: "space-between",
      },
      actions: {
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: "{spacing.md}",
        justifyContent: "flex-end",
        marginBlockStart: "calc({spacing.md} * 2)",
      },
      content: {
        ...panel,
        position: "fixed",
        inset: 0,
        margin: "auto",
        blockSize: "fit-content",
        maxBlockSize: "calc(100% - 2rem)",
        overflow: "auto",
        "&::backdrop": { background: "{colors.backdrop}" },
      },
      progress: muted,
      closeTrigger: button,
      title: {
        margin: "{spacing.md} 0 {spacing.xs}",
        fontSize: "1.25rem",
        lineHeight: 1.3,
        fontWeight: "{fontWeights.semibold}",
      },
      description: {
        margin: 0,
        color: "{colors.secondary}",
        lineHeight: "{lineHeights.normal}",
      },
      backTrigger: button,
      nextTrigger: primaryButton,
    },
    variants: {
      size: {
        sm: {
          trigger: height("sm"),
          closeTrigger: height("sm"),
          backTrigger: height("sm"),
          nextTrigger: height("sm"),
          content: {
            ...sizing("sm"),
            inlineSize: "min(22rem, calc(100% - 2rem))",
          },
        },
        md: {
          trigger: height("md"),
          closeTrigger: height("md"),
          backTrigger: height("md"),
          nextTrigger: height("md"),
          content: {
            ...sizing("md"),
            inlineSize: "min(28rem, calc(100% - 2rem))",
          },
        },
        lg: {
          trigger: height("lg"),
          closeTrigger: height("lg"),
          backTrigger: height("lg"),
          nextTrigger: height("lg"),
          content: {
            ...sizing("lg"),
            inlineSize: "min(34rem, calc(100% - 2rem))",
          },
        },
      },
    },
    defaultVariants: { size: "md" },
  },
} satisfies Record<string, Recipe>
