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
      bg: "controlSurface",
      fontSize: "md",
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
      gap: 0,
      minHeight: "26px",
      height: "26px",
      cursor: "pointer",
      overflowWrap: "anywhere",
      _disabled: {
        color: "disabledText",
        cursor: "not-allowed",
      },
      bg: "transparent",
      color: "text",
      padding: 0,
      paddingInlineStart: "calc((var(--depth,1) - 1) * 18px)",
      borderRadius: 0,
      _selected: { bg: "primarySoft" },
      "&:is([data-selected],[aria-selected=true]):is(:hover,:focus-visible)": {
        bg: "primarySoft",
      },
      "@media (hover: hover)": {
        _hover: {
          bg: "highlight",
        },
      },
      _focusVisible: {
        bg: "highlight",
        "&:is([data-selected],[aria-selected=true])": { bg: "primarySoft" },
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
    },
    branchTrigger: {
      display: "grid",
      placeItems: "center",
      flexShrink: 0,
      width: "24px",
      height: "24px",
      boxSizing: "border-box",
      border: 0,
      padding: "6px",
      bg: "transparent",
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
      width: "12px",
      height: "12px",
      fontSize: 0,
      display: "grid",
      placeItems: "center",
      "&::after": {
        content: '""',
        display: "block",
        width: "12px",
        height: "12px",
        bg: "currentColor",
        clipPath: "polygon(37.5% 18.75%, 75% 50%, 37.5% 81.25%)",
      },
    },
    branchText: {
      minWidth: 0,
      overflowWrap: "anywhere",
    },
    branchContent: {
      listStyle: "none",
      marginBlock: 0,
      paddingInlineStart: 0,
      // Kit already delegates branch visibility/presence to the Collapsible primitive.
      "&[data-state=open]": {
        animation: "rd-element-collapse-in 300ms ease-in-out",
        _reducedMotion: { animation: "none" },
      },
      "&[data-state=closed]:not([hidden])": {
        animation: "rd-element-collapse-out 300ms ease-in-out",
        _reducedMotion: { animation: "none" },
      },
      _reducedMotion: { animation: "none" },
      overflow: "hidden",
    },
    item: {
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      gap: 0,
      minHeight: "26px",
      height: "26px",
      cursor: "pointer",
      overflowWrap: "anywhere",
      _disabled: {
        color: "disabledText",
        cursor: "not-allowed",
      },
      bg: "transparent",
      color: "text",
      padding: 0,
      paddingInlineStart: "calc(24px + (var(--depth,1) - 1) * 18px)",
      borderRadius: 0,
      _selected: { bg: "primarySoft" },
      "&:is([data-selected],[aria-selected=true]):is(:hover,:focus-visible)": {
        bg: "primarySoft",
      },
      "@media (hover: hover)": {
        _hover: {
          bg: "highlight",
        },
      },
      _focusVisible: {
        bg: "highlight",
        "&:is([data-selected],[aria-selected=true])": { bg: "primarySoft" },
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
    },
    itemText: {
      minWidth: 0,
      overflowWrap: "anywhere",
    },
    // Ready selection is single; ElTree current-node styling is a row highlight, not a trailing tick.
    itemIndicator: { display: "none" },
  },
  variants: {
    size: {
      // ElTree's reference row is fixed at 26px. Compact and spacious
      // densities are Destyler extensions, not upstream Tree sizes.
      sm: {
        label: { fontSize: "sm" },
        tree: { fontSize: "sm" },
        branchControl: { height: "24px", minHeight: "24px" },
        item: { height: "24px", minHeight: "24px" },
      },
      md: {},
      lg: {
        label: { fontSize: "lg" },
        tree: { fontSize: "lg" },
        branchControl: { height: "32px", minHeight: "32px" },
        item: { height: "32px", minHeight: "32px" },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
