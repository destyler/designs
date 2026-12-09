import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: tabs.scss. */
export const tabsRecipe = {
  slots: ["root", "list", "trigger", "content", "indicator"],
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
        gap: "10px",
      },
      color: "foreground",
    },
    list: {
      display: "flex",
      alignItems: "stretch",
      justifyContent: "flex-start",
      boxSizing: "border-box",
      flexWrap: "nowrap",
      overflowX: "auto",
      scrollbarWidth: "none",
      gap: 0,
      width: "100%",
      minHeight: "40px",
      padding: 0,
      position: "relative",
      // Kit reports the measured trigger rect, including padding. Theme Chalk
      // moves the bar under the label itself, inset by 20px except at the ends.
      "--rd-tabs-indicator-start": "20px",
      "--rd-tabs-indicator-end": "20px",
      "&:has(> [data-part=trigger]:first-child[data-selected])": {
        "--rd-tabs-indicator-start": "0px",
      },
      "&:has(> [data-part=trigger]:last-of-type[data-selected])": {
        "--rd-tabs-indicator-end": "0px",
      },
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
        maxInlineSize: "100%",
        overflowX: "visible",
        "&::after": {
          height: "100%",
          width: "2px",
          insetInlineStart: "auto",
          insetInlineEnd: 0,
        },
      },
    },
    trigger: {
      maxInlineSize: "100%",
      "& > [data-rd-tab-label]": {
        minWidth: 0,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
      },
      transition: "none",
      _reducedMotion: { transition: "none" },
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "6px",
      flexShrink: 0,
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
      _focusVisible: {
        boxShadow: "0 0 2px 2px {colors.primary} inset",
        borderRadius: "3px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
      _disabled: {
        color: "disabledText",
        cursor: "not-allowed",
        _hover: { color: "disabledText" },
      },
      minHeight: "40px",
      position: "relative",
      "&[data-orientation=horizontal]:first-child": { paddingInlineStart: 0 },
      "&[data-orientation=horizontal]:last-of-type": { paddingInlineEnd: 0 },
      "&[data-orientation=vertical]": { justifyContent: "flex-end" },
      _selected: { color: "primary" },
    },
    indicator: {
      pointerEvents: "none",
      bg: "primary",
      zIndex: 1,
      // Native Kit supplies --left / --top / --width / --height and guards the
      // initial transition. Override only the properties it moves to match
      // Element Plus's active-bar transform plus dimension interpolation.
      "--transition-duration": "300ms",
      "--transition-timing-function": "cubic-bezier(.645,.045,.355,1)",
      transitionProperty: "width, transform!important",
      bottom: 0,
      left: "0!important",
      width:
        "max(0px, calc(var(--width,0px) - var(--rd-tabs-indicator-start) - var(--rd-tabs-indicator-end)))",
      height: "2px",
      transform:
        "translateX(calc(var(--left,0px) + var(--rd-tabs-indicator-start)))",
      "&[data-orientation=vertical]": {
        transitionProperty: "height, transform!important",
        top: "0!important",
        left: "auto!important",
        bottom: "auto",
        right: 0,
        width: "2px",
        height: "var(--height,0px)",
        transform: "translateY(var(--top,0px))",
      },
      _reducedMotion: { "--transition-duration": "0ms" },
      _forcedColors: { backgroundColor: "Highlight" },
    },
    content: {
      flex: "1",
      minWidth: 0,
      overflowWrap: "anywhere",
      overflow: "hidden",
      position: "relative",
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
      // The official Tab header remains 40px in md. sm and lg are
      // Destyler density extensions; keep 20px inline padding so the
      // active underline remains aligned to the label in every density.
      sm: {
        list: { minHeight: "32px" },
        trigger: {
          minHeight: "32px",
          fontSize: "sm",
          height: "32px",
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
        list: { minHeight: "48px" },
        trigger: {
          minHeight: "48px",
          fontSize: "lg",
          height: "48px",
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
