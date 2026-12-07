import type { Recipe, Style } from "@destyler-ui/system"
import {
  foreground,
  surface,
  primary,
  onPrimary,
  muted,
  border,
  radius,
  focus,
  disabled,
  selected,
  button,
} from "../../shared/collection.js"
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

export const calendarRecipe = {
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
} satisfies Recipe
