import type { Recipe } from "@destyler-ui/system"
import { iconMask } from "../../shared/icons"

/** Single disclosure adapted from Theme Chalk collapse-item.scss. */
export const collapsibleRecipe = {
  slots: ["root", "trigger", "content"],
  base: {
    root: {
      fontFamily: "{fonts.body}",
      minWidth: 0,
      color: "foreground",
      borderTop: "1px solid {colors.collapseBorder}",
      borderBottom: "1px solid {colors.collapseBorder}",
    },
    trigger: {
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      width: "100%",
      minHeight: "48px",
      padding: "0 8px 0 0",
      border: 0,
      borderRadius: 0,
      textAlign: "left",
      bg: "surface",
      color: "foreground",
      fontFamily: "{fonts.body}",
      fontSize: "13px",
      lineHeight: "1.5",
      fontWeight: "medium",
      overflowWrap: "anywhere",
      cursor: "pointer",
      outline: "none",
      "&::after": {
        content: '""',
        display: "block",
        width: "13px",
        height: "13px",
        flexShrink: 0,
        backgroundColor: "currentColor",
        maskImage: iconMask("ArrowRight"),
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
        transition: "transform 300ms",
        _reducedMotion: { transition: "none" },
      },
      "&[data-state=open]::after": { transform: "rotate(90deg)" },
      _disabled: { color: "disabledText", cursor: "not-allowed" },
      _focusVisible: {
        color: "primary",
        _forcedColors: { outline: "2px solid Highlight" },
      },
    },
    content: {
      boxSizing: "border-box",
      bg: "surface",
      color: "foreground",
      fontSize: "13px",
      lineHeight: 1.769230769230769,
      overflow: "hidden",
      padding: "0 0 25px",
      "&[data-state=open]": {
        animation: "rd-element-collapse-in 300ms ease-in-out",
        _reducedMotion: { animation: "none" },
      },
      "&[data-state=closed]:not([hidden])": {
        animation: "rd-element-collapse-out 300ms ease-in-out",
        _reducedMotion: { animation: "none" },
      },
      _reducedMotion: { animation: "none" },
    },
  },
  variants: {
    size: {
      sm: {
        trigger: { minHeight: "40px", fontSize: "12px" },
        content: { fontSize: "12px", paddingBottom: "20px" },
      },
      md: {},
      lg: {
        trigger: { minHeight: "56px", fontSize: "14px" },
        content: { fontSize: "14px", paddingBottom: "30px" },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
