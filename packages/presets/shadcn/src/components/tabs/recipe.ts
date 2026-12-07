import type { Recipe, Style } from "@destyler-ui/system"
import {
  foreground,
  surface,
  border,
  radius,
  focus,
  disabled,
  button,
} from "../../shared/collection.js"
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

export const tabsRecipe = {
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
} satisfies Recipe
