import type { Recipe } from "@destyler-ui/system"

export const treeRecipe = {
  slots: [
    "root",
    "label",
    "tree",
    "branch",
    "branchControl",
    "branchTrigger",
    "branchIndicator",
    "branchText",
    "branchContent",
    "item",
    "itemText",
    "itemIndicator",
  ],
  base: {
    root: {
      minW: "0",
      color: "{colors.foreground}",
      fontFamily: "{fonts.body}",
    },
    label: {
      display: "block",
      m: "0 0 6px",
      fontSize: "{fontSizes.md}",
      lineHeight: "{lineHeights.normal}",
      fontWeight: "{fontWeights.semibold}",
    },
    tree: {
      listStyle: "none",
      m: "0",
      p: "0",
    },
    branch: {
      listStyle: "none",
    },
    branchControl: {
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      minH: "{sizes.control.md}",
      py: "{spacing.1}",
      rounded: "{radii.control}",
      overflowWrap: "anywhere",
      "&:is([data-selected],[aria-selected=true])": {
        bg: "{colors.glassSelected}",
        color: "{colors.foreground}",
        fontWeight: "{fontWeights.medium}",
        borderColor: "{colors.glassEdge}",
        _forcedColors: {
          bg: "Highlight",
          color: "HighlightText",
          borderColor: "Highlight",
        },
      },
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        borderColor: "{colors.ring}",
        shadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: {
          outline: "2px solid Highlight",
          shadow: "none",
          outlineColor: "Highlight",
        },
      },
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
      },
      "&[data-selected]:focus-visible": {
        outlineColor: "{colors.onPrimary}",
      },
      _forcedColors: {
        "&[data-selected]": {
          borderInlineStart: "2px solid Highlight",
        },
      },
      "&[data-highlighted]": {
        bg: "{colors.glassSelected}",
        color: "{colors.foreground}",
        borderColor: "{colors.glassEdge}",
        _forcedColors: {
          bg: "Highlight",
          color: "HighlightText",
          borderColor: "Highlight",
        },
      },
      "&:is([aria-current=page],[aria-selected=true],[data-selected],[data-current],[data-active])":
        {
          bg: "{colors.glassSelected}",
          color: "{colors.foreground}",
          borderColor: "{colors.glassEdge}",
          _forcedColors: {
            bg: "Highlight",
            color: "HighlightText",
            borderColor: "Highlight",
          },
        },
    },
    branchTrigger: {
      display: "grid",
      placeItems: "center",
      flexShrink: "0",
      minInlineSize: "20px",
      minBlockSize: "28px",
      cursor: "pointer",
      rounded: "999px",
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        _forcedColors: {
          outlineColor: "Highlight",
        },
      },
      "&:hover": {
        bg: "{colors.glassSelected}",
      },
    },
    branchIndicator: {
      "&[data-state=open]": {
        transform: "rotate(90deg)",
      },
    },
    branchText: {
      minW: "0",
      overflowWrap: "anywhere",
    },
    branchContent: {
      listStyle: "none",
      my: "0",
      paddingInlineStart: "14px",
    },
    item: {
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      minH: "{sizes.control.md}",
      py: "{spacing.1}",
      rounded: "{radii.control}",
      overflowWrap: "anywhere",
      paddingInlineStart: "26px",
      "&:is([data-selected],[aria-selected=true])": {
        bg: "{colors.glassSelected}",
        color: "{colors.foreground}",
        fontWeight: "{fontWeights.medium}",
        borderColor: "{colors.glassEdge}",
        _forcedColors: {
          bg: "Highlight",
          color: "HighlightText",
          borderColor: "Highlight",
        },
      },
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        borderColor: "{colors.ring}",
        shadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: {
          outline: "2px solid Highlight",
          shadow: "none",
          outlineColor: "Highlight",
        },
      },
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
      },
      "&[data-selected]:focus-visible": {
        outlineColor: "{colors.onPrimary}",
      },
      _forcedColors: {
        "&[data-selected]": {
          borderInlineStart: "2px solid Highlight",
        },
      },
      "&[data-highlighted]": {
        bg: "{colors.glassSelected}",
        color: "{colors.foreground}",
        borderColor: "{colors.glassEdge}",
        _forcedColors: {
          bg: "Highlight",
          color: "HighlightText",
          borderColor: "Highlight",
        },
      },
      "&:is([aria-current=page],[aria-selected=true],[data-selected],[data-current],[data-active])":
        {
          bg: "{colors.glassSelected}",
          color: "{colors.foreground}",
          borderColor: "{colors.glassEdge}",
          _forcedColors: {
            bg: "Highlight",
            color: "HighlightText",
            borderColor: "Highlight",
          },
        },
    },
    itemText: {
      minW: "0",
      overflowWrap: "anywhere",
    },
    itemIndicator: {
      marginInlineStart: "auto",
      marginInlineEnd: "6px",
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          fontSize: "{fontSizes.sm}",
        },
        item: {
          minH: "{sizes.control.sm}",
        },
        branchControl: {
          minH: "{sizes.control.sm}",
        },
      },
      md: {
        root: {
          fontSize: "{fontSizes.md}",
        },
      },
      lg: {
        root: {
          fontSize: "{fontSizes.lg}",
        },
        item: {
          minH: "{sizes.control.lg}",
        },
        branchControl: {
          minH: "{sizes.control.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
