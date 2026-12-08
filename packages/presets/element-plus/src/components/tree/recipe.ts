import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: tree.scss. */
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
      minWidth: 0,
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
    label: {
      display: "block",
      margin: "0 0 6px",
      fontSize: "md",
      lineHeight: "24px",
      fontWeight: "normal",
      color: "text",
      _invalid: {
        color: "destructive",
      },
      _disabled: {
        color: "disabledText",
      },
    },
    tree: {
      listStyle: "none",
      margin: 0,
      padding: 0,
    },
    branch: {
      listStyle: "none",
    },
    branchControl: {
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      minHeight: "26px",
      paddingBlock: "{spacing.1}",
      overflowWrap: "anywhere",
      _disabled: {
        color: "disabledText",
        cursor: "not-allowed",
      },
      bg: "transparent",
      color: "text",
      padding: "0 8px",
      borderRadius: 0,
      _selected: {
        bg: "primarySoft",
        color: "primary",
      },
      "@media (hover: hover)": {
        _hover: {
          bg: "mutedSurface",
        },
      },
      _focusVisible: {
        outline: "2px solid {colors.primaryLight5}",
        outlineOffset: "1px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
    },
    branchTrigger: {
      display: "grid",
      placeItems: "center",
      flexShrink: 0,
      minInlineSize: "20px",
      minBlockSize: "28px",
      cursor: "pointer",
      color: "placeholder",
    },
    branchIndicator: {
      transition: "transform 300ms ease-in-out",
      _reducedMotion: { transition: "none" },
      "&[data-state=open]": {
        transform: "rotate(90deg)",
      },
      color: "placeholder",
    },
    branchText: {
      minWidth: 0,
      overflowWrap: "anywhere",
    },
    branchContent: {
      listStyle: "none",
      marginBlock: 0,
      paddingInlineStart: "14px",
    },
    item: {
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      minHeight: "26px",
      paddingBlock: "{spacing.1}",
      overflowWrap: "anywhere",
      _disabled: {
        color: "disabledText",
        cursor: "not-allowed",
      },
      paddingInlineStart: "26px",
      bg: "transparent",
      color: "text",
      padding: "0 8px",
      borderRadius: 0,
      _selected: {
        bg: "primarySoft",
        color: "primary",
      },
      "@media (hover: hover)": {
        _hover: {
          bg: "mutedSurface",
        },
      },
      _focusVisible: {
        outline: "2px solid {colors.primaryLight5}",
        outlineOffset: "1px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
    },
    itemText: {
      minWidth: 0,
      overflowWrap: "anywhere",
    },
    itemIndicator: {
      marginInlineStart: "auto",
      marginInlineEnd: "6px",
      color: "primary",
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          fontSize: "{fontSizes.sm}",
        },
        item: {
          minHeight: "{sizes.control.sm}",
        },
        branchControl: {
          minHeight: "{sizes.control.sm}",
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
          minHeight: "{sizes.control.lg}",
        },
        branchControl: {
          minHeight: "{sizes.control.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
