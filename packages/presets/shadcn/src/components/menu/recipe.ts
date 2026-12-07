import type { Recipe } from "@destyler-ui/system"
import {
  foreground,
  surface,
  border,
  radius,
  focus,
  disabled,
  button,
} from "../../shared/collection.js"

export const menuRecipe = {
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
} satisfies Recipe
