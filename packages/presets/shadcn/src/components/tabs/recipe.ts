import type { Recipe } from "@destyler-ui/system"

export const tabsRecipe = {
  slots: ["root", "list", "trigger", "content", "indicator"],
  base: {
    root: {
      display: "flex",
      flexDirection: "column",
      gap: "{spacing.2}",
      minWidth: 0,
      color: "{colors.foreground}",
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
      flexWrap: "nowrap",
      gap: 0,
      width: "fit-content",
      maxWidth: "100%",
      padding: "3px",
      borderRadius: "{radii.lg}",
      backgroundColor: "{colors.mutedSurface}",
      "&[data-orientation=vertical]": { flexDirection: "column" },
      "&:not([data-orientation=vertical])": { height: "32px" },
    },
    trigger: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minWidth: 0,
      "& > [data-rd-tab-label]": {
        minWidth: 0,
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
      },
      minHeight: 0,
      border: "1px solid transparent",
      borderRadius: "{radii.md}",
      boxShadow: "none",
      backgroundColor: "transparent",
      color: "{colors.tabsInactive}",
      paddingInline: "{spacing.3}",
      font: "inherit",
      cursor: "pointer",
      overflowWrap: "anywhere",
      _focusVisible: {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "{colors.ring}",
        boxShadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
      },
      _disabled: { opacity: "disabled", pointerEvents: "none" },
      position: "relative",
      lineHeight: "20px",
      transitionProperty: "all",
      transitionDuration: "150ms",
      whiteSpace: "nowrap",
      maxWidth: "100%",
      fontWeight: "{fontWeights.medium}",
      _selected: {
        backgroundColor: "{colors.tabsActiveSurface}",
        borderColor: "{colors.tabsActiveBorder}",
        color: "{colors.foreground}",
        boxShadow: "{shadows.small}",
      },
      padding: "2px 6px",
      gap: "6px",
      "@media (hover: hover)": {
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          backgroundColor: "{colors.highlight}",
        },
        "&:not([data-disabled],:disabled):hover": {
          color: "{colors.foreground}",
        },
        "&[data-selected]:hover": {
          backgroundColor: "{colors.tabsActiveSurface}",
        },
      },
    },
    // Shadcn uses the selected trigger itself as the indicator.
    indicator: { display: "none" },
    content: {
      flex: "1",
      outline: "none",
      minWidth: 0,
      overflowWrap: "anywhere",
      _focusVisible: {
        outline: "2px solid transparent",
        outlineOffset: "2px",
        borderColor: "{colors.ring}",
        boxShadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
      },
    },
  },
  variants: {
    size: {
      sm: {
        trigger: {
          minHeight: "calc({sizes.control.sm} - 7px)",
          fontSize: "{fontSizes.sm}",
          height: "calc({sizes.control.sm} - 7px)",
        },
        content: { fontSize: "{fontSizes.sm}" },
        list: {
          "&:not([data-orientation=vertical])": {
            height: "{sizes.control.sm}",
          },
        },
      },
      md: {
        trigger: {
          minHeight: "calc({sizes.control.md} - 7px)",
          fontSize: "{fontSizes.md}",
          height: "calc({sizes.control.md} - 7px)",
        },
        content: { fontSize: "{fontSizes.md}" },
        list: {
          "&:not([data-orientation=vertical])": {
            height: "{sizes.control.md}",
          },
        },
      },
      lg: {
        trigger: {
          minHeight: "calc({sizes.control.lg} - 7px)",
          fontSize: "{fontSizes.lg}",
          height: "calc({sizes.control.lg} - 7px)",
        },
        content: { fontSize: "{fontSizes.lg}" },
        list: {
          "&:not([data-orientation=vertical])": {
            height: "{sizes.control.lg}",
          },
        },
      },
    },
  },
  defaultVariants: { size: "md" },
} satisfies Recipe
