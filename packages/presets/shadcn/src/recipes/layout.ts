import type { Recipe, SlotStyles, Style } from "@destyler-ui/system"

const focusRing = {
  outline: "3px solid {colors.primary}",
  outlineOffset: "3px",
} satisfies Style

const carouselButton: Style = {
  boxSizing: "border-box",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minWidth: "32px",
  paddingInline: "{spacing.2}",
  border: "1px solid {colors.hairline}",
  borderRadius: "50%",
  boxShadow: "{shadows.control}",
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
    slots: ["root", "image", "fallback", "dot"],
    base: {
      root: {
        display: "flex",
        position: "relative",
        userSelect: "none",
        aspectRatio: "1",
        overflow: "hidden",
        flexShrink: 0,
        verticalAlign: "middle",
        borderRadius: "50%",
        fontFamily: "{fonts.body}",
        "&.rd-avatar-group-item": {
          boxShadow: "0 0 0 2px {colors.surface}",
          "&:not(:first-child)": { marginInlineStart: "-8px" },
        },
      },
      image: {
        aspectRatio: "1",
        inlineSize: "100%",
        blockSize: "100%",
        objectFit: "cover",
      },
      dot: {
        position: "absolute",
        right: 0,
        bottom: 0,
        zIndex: 10,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "50%",
        backgroundColor: "{colors.primary}",
        boxShadow: "0 0 0 2px {colors.surface}",
        userSelect: "none",
        _forcedColors: { outline: "1px solid CanvasText" },
      },
      fallback: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        inlineSize: "100%",
        blockSize: "100%",
        borderRadius: "50%",
        bg: "highlight",
        color: "secondary",
        minInlineSize: 0,
        maxInlineSize: "100%",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
        fontWeight: "normal",
      },
    },
    variants: {
      size: {
        sm: {
          root: { inlineSize: "{sizes.avatar.sm}", fontSize: "sm" },
          dot: { width: "8px", height: "8px" },
        },
        md: {
          root: { inlineSize: "{sizes.avatar.md}", fontSize: "md" },
          dot: { width: "10px", height: "10px" },
        },
        lg: {
          root: { inlineSize: "{sizes.avatar.lg}", fontSize: "lg" },
          dot: { width: "12px", height: "12px" },
        },
      },
    },
    defaultVariants: { size: "md" },
  },
  "avatar-group": {
    slots: ["root", "count"],
    base: {
      root: {
        display: "inline-flex",
        alignItems: "center",
        fontFamily: "{fonts.body}",
      },
      count: {
        position: "relative",
        display: "flex",
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "50%",
        bg: "highlight",
        color: "secondary",
        boxShadow: "0 0 0 2px {colors.surface}",
        marginInlineStart: "-8px",
        fontSize: "md",
      },
    },
    variants: {
      size: {
        sm: {
          count: {
            width: "{sizes.avatar.sm}",
            height: "{sizes.avatar.sm}",
            fontSize: "sm",
          },
        },
        md: {
          count: { width: "{sizes.avatar.md}", height: "{sizes.avatar.md}" },
        },
        lg: {
          count: { width: "{sizes.avatar.lg}", height: "{sizes.avatar.lg}" },
        },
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
        alignItems: "center",
        listStyle: "none",
        margin: 0,
        padding: 0,
        gap: "6px",
        "@media (min-width: 640px)": { gap: "10px" },
      },
      item: {
        display: "inline-flex",
        minInlineSize: 0,
        alignItems: "center",
        gap: "6px",
      },
      link: {
        overflowWrap: "anywhere",
        textDecoration: "none",
        color: "secondary",
        textUnderlineOffset: "0.15em",
        transitionProperty: "color",
        transitionDuration: "150ms",
        _hover: { color: "foreground" },
        _focusVisible: focusRing,
        "&[data-current=page], &[aria-current=page]": {
          color: "foreground",
          fontWeight: "normal",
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
        position: "relative",
        minInlineSize: 0,
        fontFamily: "{fonts.body}",
        color: "foreground",
      },
      itemGroup: {},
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
        "&[data-rd-dots=false]": { display: "none" },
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
        md: {
          ...carouselSize("md"),
          prevTrigger: {
            width: "32px",
            height: "32px",
            minHeight: "32px",
            paddingInline: 0,
          },
          nextTrigger: {
            width: "32px",
            height: "32px",
            minHeight: "32px",
            paddingInline: 0,
          },
        },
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
        display: "flex",
        flexDirection: "column",
        gap: "24px",
        border: 0,
        margin: 0,
        color: "foreground",
        fontFamily: "{fonts.body}",
        _disabled: { opacity: "disabled" },
      },
      legend: {
        fontWeight: "medium",
        marginBlockEnd: "12px",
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
        display: "flex",
        alignItems: "center",
        gap: "sm",
        userSelect: "none",
        color: "foreground",
        fontWeight: "medium",
        fontFamily: "{fonts.body}",
        lineHeight: 1,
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
            borderBlockStart: "1px solid {colors.hairline}",
          },
        },
        vertical: {
          root: {
            display: "inline-block",
            minBlockSize: "1em",
            alignSelf: "stretch",
            borderInlineStart: "1px solid {colors.hairline}",
          },
        },
      },
    },
    defaultVariants: { orientation: "horizontal" },
  },
  "scroll-area": {
    slots: ["root", "viewport", "content", "scrollbar", "thumb", "corner"],
    base: {
      root: {
        position: "relative",
        minInlineSize: 0,
        maxInlineSize: "100%",
        border: 0,
        bg: "surface",
        color: "foreground",
      },
      viewport: {
        width: "100%",
        height: "100%",
        borderRadius: "inherit",
        transitionProperty: "color,box-shadow",
        transitionDuration: "150ms",
        overscrollBehavior: "contain",
        _focusVisible: { ...focusRing, outlineOffset: "-3px" },
      },
      content: { p: "md" },
      scrollbar: { display: "none" },
      thumb: { display: "none" },
      corner: { display: "none" },
    },
  },
  splitter: {
    slots: ["root", "panel", "resizeTrigger"],
    base: {
      root: {
        display: "flex",
        width: "100%",
        minInlineSize: 0,
        fontFamily: "{fonts.body}",
        border: "1px solid {colors.hairline}",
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
        position: "relative",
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
        "&::after": {
          content: '""',
          position: "absolute",
          width: "12px",
          height: "16px",
          border: "1px solid {colors.hairline}",
          borderRadius: "2px",
          backgroundColor: "{colors.surface}",
          backgroundImage:
            "radial-gradient({colors.secondary} 1px, transparent 1px)",
          backgroundSize: "3px 3px",
          _forcedColors: {
            borderColor: "ButtonText",
            backgroundColor: "Canvas",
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
            "&::after": { width: "16px", height: "12px" },
            "&::before": { blockSize: "1px", inlineSize: "100%" },
          },
        },
      },
    },
    defaultVariants: { orientation: "horizontal" },
  },
} satisfies Record<string, Recipe>
