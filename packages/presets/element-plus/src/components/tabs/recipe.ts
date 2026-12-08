import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: tabs.scss. */
export const tabsRecipe = {
  slots: ["root", "list", "trigger", "content"],
  base: {
    root: {
      display: "flex",
      flexDirection: "column",
      gap: "15px",
      minWidth: 0,
      fontFamily: "{fonts.body}",
      "&[data-orientation=vertical]": {
        flexDirection: "row",
        alignItems: "start",
      },
      color: "foreground",
    },
    list: {
      display: "flex",
      alignItems: "stretch",
      justifyContent: "flex-start",
      boxSizing: "border-box",
      flexWrap: "wrap",
      gap: 0,
      width: "100%",
      minHeight: "40px",
      padding: 0,
      position: "relative",
      borderRadius: 0,
      bg: "transparent",
      "&::after": {
        content: '""',
        position: "absolute",
        insetInline: 0,
        bottom: 0,
        height: "2px",
        bg: "hairline",
        pointerEvents: "none",
      },
      "&[data-orientation=vertical]": {
        flexDirection: "column",
        width: "fit-content",
        "&::after": {
          height: "100%",
          width: "2px",
          insetInlineStart: "auto",
          insetInlineEnd: 0,
        },
      },
    },
    trigger: {
      transition:
        "color 300ms cubic-bezier(.645,.045,.355,1), background-color 300ms",
      _reducedMotion: { transition: "none" },
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "6px",
      height: "40px",
      border: 0,
      borderRadius: 0,
      bg: "transparent",
      color: "foreground",
      fontFamily: "{fonts.body}",
      fontWeight: "medium",
      fontSize: "md",
      lineHeight: 1,
      padding: "0 20px",
      cursor: "pointer",
      whiteSpace: "nowrap",
      boxShadow: "none",
      outline: "none",
      "@media (hover: hover)": {
        _hover: {
          color: "primary",
        },
      },
      _active: {
        bg: "primarySoft",
        borderColor: "primary",
        color: "primary",
      },
      _focusVisible: {
        outline: "2px solid {colors.primaryLight5}",
        outlineOffset: "1px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
      _disabled: {
        color: "disabledText",
        cursor: "not-allowed",
      },
      minHeight: "40px",
      position: "relative",
      "&:first-child": { paddingInlineStart: 0 },
      "&:last-child": { paddingInlineEnd: 0 },
      _selected: {
        color: "primary",
        "&::after": {
          content: '""',
          position: "absolute",
          bottom: 0,
          left: "20px",
          right: "20px",
          height: "2px",
          bg: "primary",
          zIndex: 1,
        },
        "&:first-child::after": { left: 0 },
        "&:last-child::after": { right: 0 },
        "&[data-orientation=vertical]::after": {
          top: 0,
          bottom: 0,
          right: 0,
          left: "auto",
          height: "100%",
          width: "2px",
        },
      },
    },
    content: {
      flex: "1",
      minWidth: 0,
      overflowWrap: "anywhere",
      _focusVisible: {
        outline: "2px solid {colors.primaryLight5}",
        outlineOffset: "1px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
    },
  },
  variants: {
    size: {
      sm: {
        trigger: {
          minHeight: "40px",
          fontSize: "md",
          height: "40px",
          padding: "0 20px",
        },
        content: {
          fontSize: "{fontSizes.sm}",
        },
      },
      md: {
        trigger: {
          minHeight: "40px",
          fontSize: "md",
          height: "40px",
          padding: "0 20px",
        },
        content: {
          fontSize: "{fontSizes.md}",
        },
      },
      lg: {
        trigger: {
          minHeight: "40px",
          fontSize: "md",
          height: "40px",
          padding: "0 20px",
        },
        content: {
          fontSize: "{fontSizes.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
