import type { Recipe, Style } from "@destyler-ui/system"

const foreground = "{colors.foreground}"
const surface = "{colors.surface}"
const primary = "{colors.primary}"
const onPrimary = "{colors.onPrimary}"
const muted = "{colors.secondary}"
const border = "1px solid {colors.hairline}"
const radius = "{radii.md}"
const focus: Style = {
  outline: "2px solid transparent",
  outlineOffset: "2px",
  borderColor: "{colors.ring}",
  boxShadow: "0 0 0 3px {colors.ringHalf}",
  _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
}
const disabled: Style = { opacity: "{opacity.disabled}", cursor: "not-allowed" }
const selected: Style = {
  backgroundColor: primary,
  color: onPrimary,
  fontWeight: "{fontWeights.semibold}",
}
const button: Style = {
  boxSizing: "border-box",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "{sizes.control.md}",
  border,
  borderRadius: radius,
  boxShadow: "{shadows.control}",
  backgroundColor: surface,
  color: foreground,
  "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
    backgroundColor: "{colors.highlight}",
  },
  paddingInline: "{spacing.3}",
  font: "inherit",
  cursor: "pointer",
  overflowWrap: "anywhere",
  _focusVisible: focus,
  _disabled: disabled,
}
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
const navigationAction: Style = {
  ...button,
  justifyContent: "flex-start",
  maxInlineSize: "100%",
  border: 0,
  backgroundColor: "transparent",
  textDecoration: "none",
  lineHeight: "{lineHeights.tight}",
  textAlign: "start",
  "&:not(:disabled):hover": { backgroundColor: "{colors.highlight}" },
  "&[aria-expanded=true]": { backgroundColor: "{colors.highlight}" },
  "&[aria-current=page]": {
    backgroundColor: "{colors.highlight}",
    fontWeight: "{fontWeights.semibold}",
    textDecoration: "underline",
    textUnderlineOffset: "0.2em",
  },
}
const dateButton: Style = {
  ...button,
  boxShadow: "none",
  backgroundColor: "transparent",
  padding: 0,
  border: "1px solid transparent",
  borderRadius: "{radii.sm}",
  "&[data-today]": { borderColor: primary },
  "&:not([data-selected],[data-disabled],:disabled):hover": {
    backgroundColor: "{colors.highlight}",
  },
  _selected: { ...selected, fontWeight: "{fontWeights.bold}" },
  "&[data-selected]:hover": selected,
  "&[data-disabled]:hover": { backgroundColor: "transparent" },
  _disabled: {
    color: muted,
    textDecoration: "line-through",
    cursor: "not-allowed",
  },
}
const stepButton: Style = {
  ...button,
  borderColor: primary,
  backgroundColor: primary,
  color: onPrimary,
}
const tabsButton: Style = {
  ...button,
  backgroundColor: "transparent",
  color: "{colors.tabsInactive}",
  position: "relative",
  lineHeight: "20px",
  transitionProperty: "all",
  transitionDuration: "150ms",
  border: "1px solid transparent",
  boxShadow: "none",
  whiteSpace: "nowrap",
  maxWidth: "100%",
  fontWeight: "{fontWeights.medium}",
  "&:not([data-disabled],:disabled):hover": { color: foreground },
  "&[data-selected]:hover": { backgroundColor: "{colors.tabsActiveSurface}" },
  _disabled: { opacity: "disabled", pointerEvents: "none" },
  _selected: {
    backgroundColor: "{colors.tabsActiveSurface}",
    borderColor: "{colors.tabsActiveBorder}",
    color: foreground,
    boxShadow: "{shadows.small}",
  },
}
const paginationItem: Style = {
  ...button,
  display: "inline-grid",
  placeItems: "center",
  minInlineSize: "{sizes.control.md}",
  paddingInline: "10px",
  "&[aria-current=page]": { ...selected, borderColor: primary },
}
const navigationList: Style = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "flex-start",
  gap: "{spacing.2}",
  listStyle: "none",
  padding: 0,
  margin: 0,
}

export const collectionRecipes = {
  calendar: {
    slots: [
      "root",
      "view",
      "prevTrigger",
      "nextTrigger",
      "table",
      "tableHead",
      "tableRow",
      "tableHeader",
      "tableBody",
      "tableCell",
      "tableCellTrigger",
      "header",
      "month",
    ],
    base: {
      root: {
        boxSizing: "border-box",
        minWidth: 0,
        width: "min(100%, 17.5rem)",
        padding: "{spacing.3}",
        border: 0,
        backgroundColor: surface,
        color: foreground,
        fontFamily: "{fonts.body}",
      },
      view: { minWidth: 0 },
      header: {
        display: "grid",
        gridTemplateColumns: "auto minmax(0, 1fr) auto",
        gap: "{spacing.1}",
        alignItems: "center",
        textAlign: "center",
      },
      month: {
        fontWeight: "{fontWeights.medium}",
        overflowWrap: "anywhere",
        userSelect: "none",
        fontSize: "{fontSizes.md}",
      },
      table: {
        tableLayout: "fixed",
        width: "100%",
        borderCollapse: "collapse",
        marginTop: "{spacing.1}",
      },
      tableHead: { color: muted },
      tableRow: { textAlign: "center" },
      tableHeader: {
        fontSize: "0.8rem",
        color: muted,
        overflow: "hidden",
        textOverflow: "ellipsis",
        fontWeight: "{fontWeights.normal}",
        userSelect: "none",
      },
      tableBody: { verticalAlign: "middle" },
      tableCell: { padding: 0 },
      tableCellTrigger: {
        ...dateButton,
        width: "100%",
        userSelect: "none",
        "&[data-today]:not([data-selected])": {
          backgroundColor: "{colors.highlight}",
          color: "{colors.accentForeground}",
          borderColor: "transparent",
        },
        "&[data-outside-range]": { visibility: "hidden" },
      },
      prevTrigger: {
        ...dateButton,
        minWidth: "{sizes.control.sm}",
        minHeight: "{sizes.control.sm}",
        border: "1px solid transparent",
      },
      nextTrigger: {
        ...dateButton,
        minWidth: "{sizes.control.sm}",
        minHeight: "{sizes.control.sm}",
        border: "1px solid transparent",
      },
    },
    variants: {
      size: {
        sm: {
          root: {
            width: "min(100%, 20rem)",
            padding: "{spacing.2}",
            fontSize: "{fontSizes.sm}",
          },
          tableCellTrigger: { minHeight: "{sizes.control.sm}" },
          prevTrigger: {
            minHeight: "{sizes.control.sm}",
            minWidth: "{sizes.control.sm}",
          },
          nextTrigger: {
            minHeight: "{sizes.control.sm}",
            minWidth: "{sizes.control.sm}",
          },
        },
        md: {
          root: { fontSize: "{fontSizes.md}" },
          tableCellTrigger: { minHeight: "32px" },
        },
        lg: {
          root: {
            width: "min(100%, 25rem)",
            padding: "{spacing.4}",
            fontSize: "{fontSizes.lg}",
          },
          tableCellTrigger: { minHeight: "{sizes.control.lg}" },
          prevTrigger: {
            minHeight: "{sizes.control.lg}",
            minWidth: "{sizes.control.lg}",
          },
          nextTrigger: {
            minHeight: "{sizes.control.lg}",
            minWidth: "{sizes.control.lg}",
          },
        },
      },
    },
    defaultVariants: { size: "md" },
  },
  collapse: {
    slots: [
      "root",
      "item",
      "itemTrigger",
      "itemIndicator",
      "itemContent",
      "heading",
    ],
    base: {
      root: { minWidth: 0, color: foreground, fontFamily: "{fonts.body}" },
      item: { borderBottom: border, "&:last-child": { borderBottom: 0 } },
      heading: { margin: 0 },
      itemTrigger: {
        ...button,
        width: "100%",
        display: "flex",
        justifyContent: "space-between",
        gap: "{spacing.4}",
        alignItems: "flex-start",
        padding: "16px 0",
        border: 0,
        borderRadius: radius,
        boxShadow: "none",
        transitionProperty: "all",
        transitionDuration: "150ms",
        lineHeight: "20px",
        backgroundColor: "transparent",
        fontWeight: "{fontWeights.medium}",
        textAlign: "start",
        "&:not([data-disabled],:disabled):hover": {
          textDecoration: "underline",
          backgroundColor: "transparent",
        },
      },
      itemIndicator: {
        flexShrink: 0,
        "&[data-state=open]": { transform: "rotate(180deg)" },
      },
      itemContent: {
        padding: "{spacing.1} {spacing.1} {spacing.3}",
        overflowWrap: "anywhere",
      },
    },
    variants: {
      size: {
        sm: {
          itemTrigger: {
            minHeight: "{sizes.control.sm}",
            fontSize: "{fontSizes.sm}",
          },
          itemContent: { fontSize: "{fontSizes.sm}" },
        },
        md: {
          itemTrigger: { fontSize: "{fontSizes.md}" },
          itemContent: { fontSize: "{fontSizes.md}" },
        },
        lg: {
          itemTrigger: {
            minHeight: "{sizes.control.lg}",
            fontSize: "{fontSizes.lg}",
          },
          itemContent: { fontSize: "{fontSizes.lg}" },
        },
      },
    },
    defaultVariants: { size: "md" },
  },
  "navigation-menu": {
    slots: ["root", "list", "item", "trigger", "content", "panelLinks", "link"],
    base: {
      root: { minInlineSize: 0, color: foreground, fontFamily: "{fonts.body}" },
      list: {
        ...navigationList,
        alignItems: "center",
        justifyContent: "center",
        gap: "4px",
      },
      item: { position: "relative", minInlineSize: 0, maxInlineSize: "100%" },
      trigger: navigationAction,
      link: navigationAction,
      content: {
        border,
        borderRadius: radius,
        padding: "{spacing.1}",
        marginBlockStart: "{spacing.1}",
        backgroundColor: surface,
        color: foreground,
      },
      panelLinks: {
        ...navigationList,
        flexDirection: "column",
        alignItems: "stretch",
        gap: "2px",
        "& a": { display: "flex" },
      },
    },
    variants: {
      size: {
        sm: {
          root: { fontSize: "{fontSizes.sm}" },
          trigger: { minHeight: "{sizes.control.sm}" },
          link: { minHeight: "{sizes.control.sm}" },
        },
        md: { root: { fontSize: "{fontSizes.md}" } },
        lg: {
          root: { fontSize: "{fontSizes.lg}" },
          trigger: { minHeight: "{sizes.control.lg}" },
          link: { minHeight: "{sizes.control.lg}" },
        },
      },
    },
    defaultVariants: { size: "md" },
  },
  pagination: {
    slots: ["root", "prevTrigger", "item", "ellipsis", "nextTrigger"],
    base: {
      root: {
        display: "flex",
        flexWrap: "wrap",
        width: "100%",
        marginInline: "auto",
        justifyContent: "center",
        alignItems: "center",
        gap: "{spacing.1}",
        color: foreground,
        fontFamily: "{fonts.body}",
      },
      prevTrigger: paginationItem,
      item: paginationItem,
      nextTrigger: paginationItem,
      ellipsis: {
        display: "inline-grid",
        placeItems: "center",
        minInlineSize: "{sizes.control.md}",
        minBlockSize: "{sizes.control.md}",
        paddingInline: "10px",
        color: muted,
      },
    },
    variants: {
      size: {
        sm: {
          root: { fontSize: "{fontSizes.sm}" },
          prevTrigger: {
            minHeight: "{sizes.control.sm}",
            minInlineSize: "{sizes.control.sm}",
          },
          nextTrigger: {
            minHeight: "{sizes.control.sm}",
            minInlineSize: "{sizes.control.sm}",
          },
          item: {
            minHeight: "{sizes.control.sm}",
            minInlineSize: "{sizes.control.sm}",
          },
          ellipsis: {
            minBlockSize: "{sizes.control.sm}",
            minInlineSize: "{sizes.control.sm}",
          },
        },
        md: { root: { fontSize: "{fontSizes.md}" } },
        lg: {
          root: { fontSize: "{fontSizes.lg}" },
          prevTrigger: {
            minHeight: "{sizes.control.lg}",
            minInlineSize: "{sizes.control.lg}",
          },
          nextTrigger: {
            minHeight: "{sizes.control.lg}",
            minInlineSize: "{sizes.control.lg}",
          },
          item: {
            minHeight: "{sizes.control.lg}",
            minInlineSize: "{sizes.control.lg}",
          },
          ellipsis: {
            minBlockSize: "{sizes.control.lg}",
            minInlineSize: "{sizes.control.lg}",
          },
        },
      },
    },
    defaultVariants: { size: "md" },
  },
  steps: {
    slots: [
      "primitiveRoot",
      "prevTrigger",
      "nextTrigger",
      "root",
      "list",
      "description",
      "actions",
      "item",
      "status",
    ],
    base: {
      root: { minWidth: 0, color: foreground, fontFamily: "{fonts.body}" },
      primitiveRoot: { minWidth: 0 },
      list: {
        display: "grid",
        gap: "{spacing.2}",
        marginBlock: "0 {spacing.3}",
        paddingInlineStart: "1.75rem",
      },
      item: {
        padding: "{spacing.1} {spacing.2}",
        overflowWrap: "anywhere",
        "&[data-current]": {
          fontWeight: "{fontWeights.bold}",
          borderInlineStart: "2px solid {colors.primary}",
        },
        "&[data-complete]::marker": {
          color: primary,
          fontWeight: "{fontWeights.bold}",
        },
      },
      description: {
        margin: "{spacing.1} 0 0",
        color: muted,
        fontWeight: "{fontWeights.normal}",
        fontSize: "{fontSizes.sm}",
      },
      actions: { display: "flex", flexWrap: "wrap", gap: "{spacing.2}" },
      prevTrigger: stepButton,
      nextTrigger: stepButton,
      status: {
        color: foreground,
        fontWeight: "{fontWeights.medium}",
        "&:not(:empty)": { marginBlockStart: "{spacing.2}" },
      },
    },
    variants: {
      size: {
        sm: {
          root: { fontSize: "{fontSizes.sm}" },
          prevTrigger: { minHeight: "{sizes.control.sm}" },
          nextTrigger: { minHeight: "{sizes.control.sm}" },
        },
        md: { root: { fontSize: "{fontSizes.md}" } },
        lg: {
          root: { fontSize: "{fontSizes.lg}" },
          prevTrigger: { minHeight: "{sizes.control.lg}" },
          nextTrigger: { minHeight: "{sizes.control.lg}" },
        },
      },
    },
    defaultVariants: { size: "md" },
  },
  tabs: {
    slots: ["root", "list", "trigger", "content"],
    base: {
      root: {
        display: "flex",
        flexDirection: "column",
        gap: "{spacing.2}",
        minWidth: 0,
        color: foreground,
        fontFamily: "{fonts.body}",
        "&[data-orientation=vertical]": {
          flexDirection: "row",
          alignItems: "start",
        },
      },
      list: {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        boxSizing: "border-box",
        flexWrap: "wrap",
        gap: 0,
        width: "fit-content",
        maxWidth: "100%",
        padding: "3px",
        borderRadius: "{radii.lg}",
        backgroundColor: "{colors.highlight}",
        "&[data-orientation=vertical]": { flexDirection: "column" },
      },
      trigger: { ...tabsButton, minHeight: 0, padding: "4px 8px", gap: "6px" },
      content: {
        flex: "1",
        outline: "none",
        minWidth: 0,
        overflowWrap: "anywhere",
        _focusVisible: focus,
      },
    },
    variants: {
      size: {
        sm: {
          trigger: {
            minHeight: "25px",
            fontSize: "{fontSizes.sm}",
          },
          content: { fontSize: "{fontSizes.sm}" },
        },
        md: {
          trigger: { minHeight: "29px", fontSize: "{fontSizes.md}" },
          content: { fontSize: "{fontSizes.md}" },
        },
        lg: {
          trigger: {
            minHeight: "33px",
            fontSize: "{fontSizes.lg}",
          },
          content: { fontSize: "{fontSizes.lg}" },
        },
      },
    },
    defaultVariants: { size: "md" },
  },
  tree: {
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
  },
  menu: {
    slots: ["trigger", "positioner", "content", "item", "root"],
    base: {
      root: {
        position: "relative",
        display: "inline-block",
        maxInlineSize: "100%",
        color: foreground,
        fontFamily: "{fonts.body}",
      },
      trigger: { ...button, gap: "{spacing.2}", maxInlineSize: "100%" },
      positioner: { zIndex: "{zIndex.modal}" },
      content: {
        boxSizing: "border-box",
        minInlineSize: "min(8rem, 85vw)",
        maxInlineSize: "min(24rem, 90vw)",
        maxBlockSize: "var(--available-height,calc(100dvh - 2rem))",
        overflowX: "hidden",
        overflowY: "auto",
        transformOrigin: "var(--transform-origin,center)",
        zIndex: "{zIndex.modal}",
        _open: { animation: "rd-shadcn-enter 150ms ease-out" },
        _reducedMotion: { animation: "none" },
        padding: "{spacing.1}",
        border,
        borderRadius: radius,
        color: "{colors.popoverForeground}",
        backgroundColor: "{colors.popover}",
        boxShadow: "{shadows.overlay}",
        _focusVisible: focus,
      },
      item: {
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        lineHeight: "20px",
        gap: "8px",
        padding: "6px 8px",
        outline: "none",
        userSelect: "none",
        borderRadius: "{radii.sm}",
        overflowWrap: "anywhere",
        cursor: "default",
        _highlighted: {
          color: "{colors.accentForeground}",
          backgroundColor: "{colors.highlight}",
        },
        _disabled: { opacity: "disabled", pointerEvents: "none" },
      },
    },
    variants: {
      size: {
        sm: {
          root: { fontSize: "{fontSizes.sm}" },
          trigger: { minHeight: "{sizes.control.sm}" },
          item: { minHeight: "{sizes.control.sm}" },
        },
        md: { root: { fontSize: "{fontSizes.md}" } },
        lg: {
          root: { fontSize: "{fontSizes.lg}" },
          trigger: { minHeight: "{sizes.control.lg}" },
          item: { minHeight: "{sizes.control.lg}" },
        },
      },
    },
    defaultVariants: { size: "md" },
  },
} satisfies Record<string, Recipe>
