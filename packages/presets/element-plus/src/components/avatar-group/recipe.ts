import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: avatar-group.scss, avatar.scss, badge.scss. */
export const avatarGroupRecipe = {
  slots: ["root", "count", "positioner", "content", "arrow", "arrowTip"],
  base: {
    root: {
      display: "inline-flex",
      alignItems: "center",
      fontFamily: "{fonts.body}",
      color: "foreground",
      "& > .rd-avatar-group-overflow": { display: "contents" },
    },
    count: {
      position: "relative",
      "&:is(button)": {
        boxSizing: "border-box",
        padding: 0,
        fontFamily: "inherit",
        fontWeight: "normal",
        cursor: "pointer",
        _focusVisible: {
          outline: "2px solid {colors.primary}",
          outlineOffset: "2px",
        },
      },
      display: "flex",
      flexShrink: 0,
      alignItems: "center",
      justifyContent: "center",
      marginInlineStart: "-8px",
      fontSize: "md",
      bg: "disabledText",
      color: "white",
      border: "1px solid {colors.borderExtraLight}",
      borderRadius: "50%",
      boxShadow: "none",
    },
    positioner: {
      zIndex: "{zIndex.modal}",
      "&:has(> [data-part=content][hidden]) > [data-part=arrow]": {
        display: "none",
      },
    },
    content: {
      boxSizing: "border-box",
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: "4px",
      maxInlineSize: "min(calc(100vw - 16px), var(--available-width, 100vw))",
      padding: "5px 11px",
      bg: "popover",
      color: "foreground",
      border: "1px solid {colors.hairline}",
      borderRadius: "{radii.md}",
      boxShadow: "none",
      "&[data-state=open]": {
        animation: "rd-element-fade-in 300ms cubic-bezier(.55,0,.1,1)",
        _reducedMotion: { animation: "none" },
      },
      "&[data-state=closed]:not([hidden])": {
        animation: "rd-element-fade-out 300ms cubic-bezier(.55,0,.1,1)",
        _reducedMotion: { animation: "none" },
      },
    },
    arrow: {
      "--arrow-size": "16px",
      "--arrow-background": "{colors.popover}",
      pointerEvents: "none",
    },
    arrowTip: {
      boxSizing: "border-box",
      backgroundColor: "{colors.popover}",
      width: "10px !important",
      height: "10px !important",
      top: "3px !important",
      left: "3px !important",
      borderTop: "1px solid {colors.hairline}",
      borderLeft: "1px solid {colors.hairline}",
      borderTopLeftRadius: "2px",
    },
  },
  variants: {
    size: {
      sm: {
        count: {
          width: "{sizes.avatar.sm}",
          height: "{sizes.avatar.sm}",
          fontSize: "md",
        },
      },
      md: {
        count: {
          width: "{sizes.avatar.md}",
          height: "{sizes.avatar.md}",
        },
      },
      lg: {
        count: {
          width: "{sizes.avatar.lg}",
          height: "{sizes.avatar.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
