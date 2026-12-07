import type { Recipe, Style } from "@destyler-ui/system"
import {
  foreground,
  primary,
  onPrimary,
  radius,
  focus,
  disabled,
  selected,
} from "../../shared/collection.js"
const row: Style = {
  boxSizing: "border-box",
  display: "flex",
  alignItems: "center",
  gap: "{spacing.2}",
  minHeight: "{sizes.control.md}",
  paddingBlock: "{spacing.1}",
  borderRadius: radius,
  overflowWrap: "anywhere",
  _selected: selected,
  _focusVisible: { ...focus, outlineOffset: "-2px" },
  _disabled: disabled,
  "&[data-selected]:focus-visible": { outlineColor: onPrimary },
  "@media (forced-colors: active)": {
    "&[data-selected]": { borderInlineStart: "2px solid Highlight" },
  },
}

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
    root: { minWidth: 0, color: foreground, fontFamily: "{fonts.body}" },
    label: {
      display: "block",
      margin: "0 0 6px",
      fontSize: "{fontSizes.md}",
      lineHeight: "{lineHeights.normal}",
      fontWeight: "{fontWeights.semibold}",
    },
    tree: { listStyle: "none", margin: 0, padding: 0 },
    branch: { listStyle: "none" },
    branchControl: row,
    branchTrigger: {
      display: "grid",
      placeItems: "center",
      flexShrink: 0,
      minInlineSize: "20px",
      minBlockSize: "28px",
      cursor: "pointer",
    },
    branchIndicator: { "&[data-state=open]": { transform: "rotate(90deg)" } },
    branchText: { minWidth: 0, overflowWrap: "anywhere" },
    branchContent: {
      listStyle: "none",
      marginBlock: 0,
      paddingInlineStart: "14px",
    },
    item: { ...row, paddingInlineStart: "26px" },
    itemText: { minWidth: 0, overflowWrap: "anywhere" },
    itemIndicator: { marginInlineStart: "auto", marginInlineEnd: "6px" },
  },
  variants: {
    size: {
      sm: {
        root: { fontSize: "{fontSizes.sm}" },
        item: { minHeight: "{sizes.control.sm}" },
        branchControl: { minHeight: "{sizes.control.sm}" },
      },
      md: { root: { fontSize: "{fontSizes.md}" } },
      lg: {
        root: { fontSize: "{fontSizes.lg}" },
        item: { minHeight: "{sizes.control.lg}" },
        branchControl: { minHeight: "{sizes.control.lg}" },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
