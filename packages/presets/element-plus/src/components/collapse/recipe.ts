import type { Recipe } from "@destyler-ui/system"
import { iconMask } from "../../shared/icons"

/** Theme Chalk: collapse.scss, collapse-item.scss, common/transition.scss. */
export const collapseRecipe = {
  slots: [
    "root",
    "item",
    "itemTrigger",
    "itemIndicator",
    "itemContent",
    "heading",
  ],
  base: {
    root: {
      minWidth: 0,
      fontFamily: "{fonts.body}",
      color: "foreground",
      borderTop: "1px solid {colors.collapseBorder}",
      borderBottom: "1px solid {colors.collapseBorder}",
    },
    item: {
      "&:last-child": { marginBottom: "-1px" },
    },
    heading: { margin: 0 },
    itemTrigger: {
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      width: "100%",
      minHeight: "48px",
      lineHeight: "48px",
      padding: "0 8px 0 0",
      border: 0,
      borderBottom: "1px solid {colors.collapseBorder}",
      borderRadius: 0,
      bg: "surface",
      color: "foreground",
      fontFamily: "{fonts.body}",
      fontWeight: "medium",
      fontSize: "13px",
      cursor: "pointer",
      textAlign: "left",
      boxShadow: "none",
      outline: "none",
      transition: "border-bottom-color 300ms",
      "& > span:first-child": {
        flex: "auto",
        minWidth: 0,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
        textAlign: "left",
      },
      _open: { borderBottomColor: "transparent" },
      _disabled: { color: "disabledText", cursor: "not-allowed" },
      _focusVisible: {
        color: "primary",
        _forcedColors: { outline: "2px solid Highlight" },
      },
      _reducedMotion: { transition: "none" },
    },
    itemIndicator: {
      transition: "transform 300ms",
      _reducedMotion: { transition: "none" },
      flexShrink: 0,
      "&[data-state=open]": { transform: "rotate(90deg)" },
      width: "13px",
      height: "13px",
      fontSize: 0,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      lineHeight: 0,
      "&::after": {
        content: '""',
        display: "block",
        width: "13px",
        height: "13px",
        backgroundColor: "currentColor",
        maskImage: iconMask("ArrowRight"),
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      },
    },
    itemContent: {
      boxSizing: "border-box",
      bg: "surface",
      borderBottom: "1px solid {colors.collapseBorder}",
      overflow: "hidden",
      willChange: "height",
      "&[data-state=open]": {
        animation: "rd-element-collapse-in 300ms ease-in-out",
        _reducedMotion: { animation: "none" },
      },
      "&[data-state=closed]:not([hidden])": {
        animation: "rd-element-collapse-out 300ms ease-in-out",
        _reducedMotion: { animation: "none" },
      },
      _reducedMotion: { animation: "none" },
      padding: "0 0 25px",
      overflowWrap: "anywhere",
      color: "foreground",
      fontSize: "13px",
      lineHeight: 1.769230769230769,
    },
  },
  // Theme Chalk exposes one native density. Keep md as the exact upstream
  // style; sm/lg are explicit Destyler density extensions.
  variants: {
    size: {
      sm: {
        itemTrigger: {
          minHeight: "40px",
          lineHeight: "40px",
          fontSize: "12px",
        },
        itemContent: { fontSize: "12px", paddingBottom: "20px" },
      },
      md: {},
      lg: {
        itemTrigger: {
          minHeight: "56px",
          lineHeight: "56px",
          fontSize: "14px",
        },
        itemContent: { fontSize: "14px", paddingBottom: "30px" },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
