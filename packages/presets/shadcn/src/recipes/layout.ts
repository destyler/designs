import type { Recipe, SlotStyles, Style } from "@destyler-ui/system"

const focusRing = {
  outline: "3px solid {colors.primary}",
  outlineOffset: "3px",
} satisfies Style

const carouselButton: Style = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minWidth: "36px",
  paddingInline: "{spacing.2}",
  border: "1px solid {colors.outline}",
  rounded: "md",
  backgroundColor: "{colors.surface}",
  color: "foreground",
  fontWeight: "medium",
  cursor: "pointer",
  "&:not([aria-disabled=true]):hover": { bg: "highlight" },
  _focusVisible: focusRing,
  "&[aria-disabled=true]": { opacity: "disabled", cursor: "not-allowed" },
}
function carouselSize(size: "sm" | "md" | "lg"): SlotStyles {
  const control = { minH: "control." + size, fontSize: size }
  return {
    item: { p: size },
    prevTrigger: control,
    nextTrigger: control,
    indicator: control,
  }
}

export const layoutRecipes = {
  "aspect-ratio": {
    slots: ["root", "content"],
    base: {
      root: { position: "relative", minInlineSize: 0, maxInlineSize: "100%" },
      content: { minInlineSize: 0, minBlockSize: 0 },
    },
  },
  avatar: {
    slots: ["root", "image", "fallback"],
    base: {
      root: {
        display: "inline-grid",
        placeItems: "center",
        aspectRatio: "1",
        overflow: "hidden",
        flexShrink: 0,
        verticalAlign: "middle",
        borderRadius: "50%",
        backgroundColor: "{colors.highlight}",
        color: "foreground",
        fontFamily: "{fonts.body}",
        border: "1px solid {colors.outline}",
      },
      image: { inlineSize: "100%", blockSize: "100%", objectFit: "cover" },
      fallback: {
        minInlineSize: 0,
        maxInlineSize: "100%",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
        fontWeight: "semibold",
      },
    },
    variants: {
      size: {
        sm: { root: { inlineSize: "{sizes.control.sm}", fontSize: "sm" } },
        md: { root: { inlineSize: "{sizes.control.md}", fontSize: "md" } },
        lg: { root: { inlineSize: "{sizes.control.lg}", fontSize: "lg" } },
      },
    },
    defaultVariants: { size: "md" },
  },
  breadcrumbs: {
    slots: ["root", "list", "item", "separator", "link"],
    base: {
      root: {
        minInlineSize: 0,
        fontFamily: "{fonts.body}",
        color: "secondary",
      },
      list: {
        display: "flex",
        flexWrap: "wrap",
        alignItems: "baseline",
        listStyle: "none",
        margin: 0,
        padding: 0,
        gap: "{spacing.1} {spacing.2}",
      },
      item: {
        display: "flex",
        minInlineSize: 0,
        alignItems: "baseline",
        gap: "sm",
      },
      link: {
        overflowWrap: "anywhere",
        textDecoration: "none",
        color: "secondary",
        textUnderlineOffset: "0.15em",
        _hover: { color: "foreground", textDecoration: "underline" },
        _focusVisible: focusRing,
        "&[data-current=page], &[aria-current=page]": {
          color: "foreground",
          fontWeight: "medium",
          textDecoration: "none",
        },
      },
      separator: { color: "secondary" },
    },
    variants: {
      size: {
        sm: { root: { fontSize: "sm" } },
        md: { root: { fontSize: "md" } },
        lg: { root: { fontSize: "lg" } },
      },
    },
    defaultVariants: { size: "md" },
  },
  carousel: {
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
    base: {
      root: {
        minInlineSize: 0,
        fontFamily: "{fonts.body}",
        color: "foreground",
      },
      itemGroup: { border: "1px solid {colors.outline}", rounded: "lg" },
      item: { minInlineSize: 0, overflowWrap: "anywhere" },
      control: {
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "xs",
        marginBlockStart: "{spacing.2}",
      },
      prevTrigger: carouselButton,
      indicatorGroup: {
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "xs",
      },
      indicator: {
        ...carouselButton,
        "&[aria-current=true]": {
          bg: "primary",
          color: "onPrimary",
          borderColor: "primary",
        },
      },
      nextTrigger: carouselButton,
      status: { margin: "{spacing.2} 0 0", textStyle: "helper" },
    },
    variants: {
      size: {
        sm: carouselSize("sm"),
        md: carouselSize("md"),
        lg: carouselSize("lg"),
      },
    },
    defaultVariants: { size: "md" },
  },
  fieldset: {
    slots: ["root", "legend", "description"],
    base: {
      root: {
        minInlineSize: 0,
        border: "1px solid {colors.outline}",
        rounded: "lg",
        margin: 0,
        color: "foreground",
        fontFamily: "{fonts.body}",
        _disabled: { opacity: "disabled" },
      },
      legend: {
        fontWeight: "semibold",
        paddingInline: "{spacing.1}",
        overflowWrap: "anywhere",
      },
      description: { textStyle: "helper", margin: 0 },
    },
    variants: {
      size: {
        sm: { root: { p: "sm" }, legend: { fontSize: "sm" } },
        md: { root: { p: "md" }, legend: { fontSize: "md" } },
        lg: { root: { p: "lg" }, legend: { fontSize: "lg" } },
      },
    },
    defaultVariants: { size: "md" },
  },
  label: {
    slots: ["root"],
    base: {
      root: {
        color: "foreground",
        fontWeight: "medium",
        fontFamily: "{fonts.body}",
        lineHeight: "tight",
      },
    },
    variants: {
      size: {
        sm: { root: { fontSize: "sm" } },
        md: { root: { fontSize: "md" } },
        lg: { root: { fontSize: "lg" } },
      },
    },
    defaultVariants: { size: "md" },
  },
  separator: {
    slots: ["root"],
    base: { root: { minInlineSize: 0, border: 0, margin: 0, flexShrink: 0 } },
    variants: {
      orientation: {
        horizontal: {
          root: {
            display: "block",
            borderBlockStart: "1px solid {colors.outline}",
          },
        },
        vertical: {
          root: {
            display: "inline-block",
            minBlockSize: "1em",
            alignSelf: "stretch",
            borderInlineStart: "1px solid {colors.outline}",
          },
        },
      },
    },
    defaultVariants: { orientation: "horizontal" },
  },
  "scroll-area": {
    slots: ["root", "viewport", "content"],
    base: {
      root: {
        minInlineSize: 0,
        maxInlineSize: "100%",
        border: "1px solid {colors.outline}",
        rounded: "lg",
        bg: "surface",
        color: "foreground",
      },
      viewport: {
        overscrollBehavior: "contain",
        _focusVisible: { ...focusRing, outlineOffset: "-3px" },
      },
      content: { p: "md" },
    },
  },
  splitter: {
    slots: ["root", "panel", "resizeTrigger"],
    base: {
      root: {
        minInlineSize: 0,
        fontFamily: "{fonts.body}",
        border: "1px solid {colors.outline}",
        rounded: "lg",
        overflow: "hidden",
        bg: "surface",
        color: "foreground",
      },
      // The Kit sets overflow:hidden inline; this override preserves reachability of clipped pane content.
      panel: {
        boxSizing: "border-box",
        minBlockSize: 0,
        minInlineSize: 0,
        overflow: "auto !important",
        padding: "{spacing.4}",
      },
      resizeTrigger: {
        appearance: "none",
        display: "grid",
        placeItems: "center",
        padding: 0,
        border: 0,
        borderRadius: 0,
        color: "outline",
        background: "transparent",
        "&::before": {
          content: '""',
          background: "currentColor",
          _forcedColors: {
            background: "ButtonText",
            forcedColorAdjust: "none",
          },
        },
        "&:is(:hover, :focus-visible):not([data-disabled])": {
          color: "primary",
        },
        _focusVisible: {
          outline: "2px solid {colors.primary}",
          outlineOffset: "-3px",
          _forcedColors: { outlineColor: "Highlight" },
        },
        "&[data-disabled]": { cursor: "default !important" },
      },
    },
    variants: {
      orientation: {
        horizontal: {
          root: {
            '& [data-scope="splitter"][data-part="root"]': {
              minBlockSize: "8rem",
            },
          },
          resizeTrigger: {
            inlineSize: "24px",
            "&::before": { inlineSize: "1px", blockSize: "100%" },
          },
        },
        vertical: {
          root: { blockSize: "16rem" },
          resizeTrigger: {
            blockSize: "24px",
            "&::before": { blockSize: "1px", inlineSize: "100%" },
          },
        },
      },
    },
    defaultVariants: { orientation: "horizontal" },
  },
} satisfies Record<string, Recipe>
