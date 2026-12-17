import type { Recipe } from "@destyler-ui/system"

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
    "controller",
    "todayTrigger",
  ],
  base: {
    root: {
      boxSizing: "border-box",
      minW: "0",
      w: "min(100%, calc(7 * {sizes.control.sm} + 16px))",
      p: "8px",
      border: "1px solid {colors.glassEdge}",
      bg: "{colors.glassFrame}",
      color: "{colors.foreground}",
      fontFamily: "{fonts.body}",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      shadow: "{shadows.glassControl}",
      rounded: "{radii.panel}",
      _forcedColors: {
        backgroundImage: "none",
        bg: "Canvas",
        color: "CanvasText",
        borderColor: "ButtonText",
        shadow: "none",
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
      },
    },
    view: {
      minW: "0",
    },
    header: {
      display: "grid",
      gridTemplateColumns: "auto minmax(0, 1fr) auto",
      gap: "{spacing.1}",
      alignItems: "center",
      textAlign: "center",
      "&[data-rd-navigation=select]": {
        display: "flex",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "8px",
      },
    },
    month: {
      fontWeight: "{fontWeights.medium}",
      overflowWrap: "anywhere",
      userSelect: "none",
      fontSize: "{fontSizes.md}",
    },
    table: {
      tableLayout: "fixed",
      w: "100%",
      borderCollapse: "separate",
      marginTop: "8px",
      borderSpacing: "0 8px",
    },
    tableHead: {
      color: "{colors.secondary}",
    },
    tableRow: {
      textAlign: "center",
    },
    tableHeader: {
      fontSize: "0.8rem",
      color: "{colors.secondary}",
      overflow: "hidden",
      textOverflow: "ellipsis",
      fontWeight: "{fontWeights.normal}",
      userSelect: "none",
      p: "0",
      lineHeight: "18px",
    },
    tableBody: {
      verticalAlign: "middle",
    },
    tableCell: {
      p: "0",
    },
    tableCellTrigger: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minH: "{sizes.control.sm}",
      border: "1px solid transparent",
      rounded: "{radii.control}",
      shadow: "none",
      bg: "transparent",
      color: "{colors.foreground}",
      px: "{spacing.3}",
      font: "inherit",
      cursor: "pointer",
      overflowWrap: "anywhere",
      p: "0",
      w: "100%",
      userSelect: "none",
      fontWeight: "{fontWeights.normal}",
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        borderColor: "{colors.ring}",
        shadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: {
          outline: "2px solid Highlight",
          shadow: "none",
          outlineColor: "Highlight",
        },
      },
      "&:is([data-disabled],:disabled)": {
        color: "{colors.secondary}",
        opacity: "0.5",
        textDecoration: "none",
      },
      "&[data-today]": {
        borderColor: "{colors.primary}",
      },
      "&:is([data-selected],[aria-selected=true])": {
        bg: "{colors.glassSelected}",
        color: "{colors.foreground}",
        fontWeight: "{fontWeights.bold}",
        borderColor: "{colors.glassEdge}",
        _forcedColors: {
          bg: "Highlight",
          color: "HighlightText",
          borderColor: "Highlight",
        },
      },
      "&[data-today]:not([data-selected])": {
        bg: "{colors.mutedSurface}",
        color: "{colors.foreground}",
        borderColor: "transparent",
      },
      "&[data-outside-range]": {
        visibility: "visible",
        color: "{colors.secondary}",
        textDecoration: "none",
        opacity: "1!important",
      },
      "&[data-outside-range]:is([data-disabled],[aria-disabled=true])": {
        pointerEvents: "none",
      },
      "&[data-selected]": {
        fontWeight: "{fontWeights.normal}",
      },
      "@media (hover: hover)": {
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.highlight}",
        },
        "&:not([data-selected],[data-disabled],:disabled):hover": {
          bg: "{colors.highlight}",
        },
        "&[data-selected]:hover": {
          bg: "{colors.primary}",
          color: "{colors.onPrimary}",
          fontWeight: "{fontWeights.semibold}",
        },
        "&[data-disabled]:hover": {
          bg: "transparent",
        },
      },
      "&[data-highlighted]": {
        bg: "{colors.glassSelected}",
        color: "{colors.foreground}",
        borderColor: "{colors.glassEdge}",
        _forcedColors: {
          bg: "Highlight",
          color: "HighlightText",
          borderColor: "Highlight",
        },
      },
      "&:is([aria-current=page],[aria-selected=true],[data-selected],[data-current],[data-active])":
        {
          bg: "{colors.glassSelected}",
          color: "{colors.foreground}",
          borderColor: "{colors.glassEdge}",
          _forcedColors: {
            bg: "Highlight",
            color: "HighlightText",
            borderColor: "Highlight",
          },
        },
    },
    prevTrigger: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minH: "{sizes.control.sm}",
      border: "1px solid {colors.glassEdge}",
      rounded: "999px",
      shadow: "{shadows.glassControl}",
      bg: "{colors.controlSurface}",
      color: "{colors.foreground}",
      px: "{spacing.3}",
      font: "inherit",
      cursor: "pointer",
      overflowWrap: "anywhere",
      p: "0",
      minW: "{sizes.control.sm}",
      fontSize: "0",
      lineHeight: "0",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        borderColor: "{colors.ring}",
        shadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: {
          outline: "2px solid Highlight",
          shadow: "none",
          outlineColor: "Highlight",
        },
      },
      "&:is([data-disabled],:disabled)": {
        color: "{colors.secondary}",
        textDecoration: "line-through",
        cursor: "not-allowed",
      },
      "&[data-today]": {
        borderColor: "{colors.primary}",
      },
      "&:is([data-selected],[aria-selected=true])": {
        bg: "{colors.primary}",
        color: "{colors.onPrimary}",
        fontWeight: "{fontWeights.bold}",
      },
      "&::after": {
        content: '""',
        display: "block",
        w: "16px",
        h: "16px",
        bg: "currentColor",
        maskImage:
          'url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m15%2018-6-6%206-6%22%2F%3E%3C%2Fsvg%3E")',
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      },
      "@media (hover: hover)": {
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.controlHover}",
        },
        "&:not([data-selected],[data-disabled],:disabled):hover": {
          bg: "{colors.highlight}",
        },
        "&[data-selected]:hover": {
          bg: "{colors.primary}",
          color: "{colors.onPrimary}",
          fontWeight: "{fontWeights.semibold}",
        },
        "&[data-disabled]:hover": {
          bg: "transparent",
        },
      },
      _forcedColors: {
        backgroundImage: "none",
        bg: "Canvas",
        color: "CanvasText",
        borderColor: "ButtonText",
        shadow: "none",
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
      },
      "&:is([data-invalid],[aria-invalid=true])": {
        borderColor: "{colors.destructive}",
      },
      "&:is([aria-expanded=true],[data-state=open])": {
        bg: "{colors.controlHover}",
      },
    },
    nextTrigger: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minH: "{sizes.control.sm}",
      border: "1px solid {colors.glassEdge}",
      rounded: "999px",
      shadow: "{shadows.glassControl}",
      bg: "{colors.controlSurface}",
      color: "{colors.foreground}",
      px: "{spacing.3}",
      font: "inherit",
      cursor: "pointer",
      overflowWrap: "anywhere",
      p: "0",
      minW: "{sizes.control.sm}",
      fontSize: "0",
      lineHeight: "0",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        borderColor: "{colors.ring}",
        shadow: "0 0 0 3px {colors.ringHalf}",
        _forcedColors: {
          outline: "2px solid Highlight",
          shadow: "none",
          outlineColor: "Highlight",
        },
      },
      "&:is([data-disabled],:disabled)": {
        color: "{colors.secondary}",
        textDecoration: "line-through",
        cursor: "not-allowed",
      },
      "&[data-today]": {
        borderColor: "{colors.primary}",
      },
      "&:is([data-selected],[aria-selected=true])": {
        bg: "{colors.primary}",
        color: "{colors.onPrimary}",
        fontWeight: "{fontWeights.bold}",
      },
      "&::after": {
        content: '""',
        display: "block",
        w: "16px",
        h: "16px",
        bg: "currentColor",
        maskImage:
          'url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m9%2018%206-6-6-6%22%2F%3E%3C%2Fsvg%3E")',
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      },
      "@media (hover: hover)": {
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.controlHover}",
        },
        "&:not([data-selected],[data-disabled],:disabled):hover": {
          bg: "{colors.highlight}",
        },
        "&[data-selected]:hover": {
          bg: "{colors.primary}",
          color: "{colors.onPrimary}",
          fontWeight: "{fontWeights.semibold}",
        },
        "&[data-disabled]:hover": {
          bg: "transparent",
        },
      },
      _forcedColors: {
        backgroundImage: "none",
        bg: "Canvas",
        color: "CanvasText",
        borderColor: "ButtonText",
        shadow: "none",
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
      },
      "&:is([data-invalid],[aria-invalid=true])": {
        borderColor: "{colors.destructive}",
      },
      "&:is([aria-expanded=true],[data-state=open])": {
        bg: "{colors.controlHover}",
      },
    },
    controller: {
      display: "inline-flex",
      flexWrap: "wrap",
      maxInlineSize: "100%",
      "& > button:is([data-scope=calendar],.rd-calendar-today)": {
        boxSizing: "border-box",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minW: "0",
        minH: "{sizes.control.sm}",
        fontSize: "12px",
        lineHeight: "1",
        p: "0 6px",
        border: "1px solid {colors.hairline}",
        bg: "{colors.surface}",
        color: "{colors.foreground}",
        cursor: "pointer",
        whiteSpace: "nowrap",
        rounded: "0",
      },
      "& > button:is([data-scope=calendar],.rd-calendar-today)::after": {
        display: "none",
      },
      "& > button:is([data-scope=calendar],.rd-calendar-today):not(:first-child)":
        {
          marginInlineStart: "-1px",
        },
      "& > button:is([data-scope=calendar],.rd-calendar-today):first-child": {
        borderStartStartRadius: "{radii.md}",
        borderEndStartRadius: "{radii.md}",
      },
      "& > button:is([data-scope=calendar],.rd-calendar-today):last-child": {
        borderStartEndRadius: "{radii.md}",
        borderEndEndRadius: "{radii.md}",
      },
      "& > button:is([data-scope=calendar],.rd-calendar-today):disabled": {
        color: "{colors.secondary}",
        opacity: "0.5",
        cursor: "not-allowed",
      },
      "& > button:is([data-scope=calendar],.rd-calendar-today):hover:not(:disabled)":
        {
          bg: "{colors.highlight}",
        },
      "& > button:is([data-scope=calendar],.rd-calendar-today):focus-visible:not(:disabled)":
        {
          outline: "2px solid transparent",
          borderColor: "{colors.ring}",
          shadow: "0 0 0 3px {colors.ringHalf}",
          _forcedColors: {
            outline: "2px solid Highlight",
            shadow: "none",
          },
        },
    },
    todayTrigger: {
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      border: "1px solid {colors.glassEdge}",
      shadow: "{shadows.glassControl}",
      rounded: "{radii.control}",
      bg: "{colors.controlSurface}",
      color: "{colors.foreground}",
      _forcedColors: {
        backgroundImage: "none",
        bg: "Canvas",
        color: "CanvasText",
        borderColor: "ButtonText",
        shadow: "none",
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
      },
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        _forcedColors: {
          outlineColor: "Highlight",
        },
      },
      "&:is([data-invalid],[aria-invalid=true])": {
        borderColor: "{colors.destructive}",
      },
      "&:is([aria-expanded=true],[data-state=open])": {
        bg: "{colors.controlHover}",
      },
      "@media (hover: hover)": {
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.controlHover}",
        },
      },
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          w: "min(100%, calc(7 * {sizes.control.sm} + 16px))",
          p: "{spacing.2}",
          fontSize: "{fontSizes.sm}",
        },
        tableCellTrigger: {
          minH: "{sizes.control.sm}",
        },
        prevTrigger: {
          minH: "{sizes.control.sm}",
          minW: "{sizes.control.sm}",
        },
        nextTrigger: {
          minH: "{sizes.control.sm}",
          minW: "{sizes.control.sm}",
        },
      },
      md: {
        root: {
          fontSize: "{fontSizes.md}",
        },
        tableCellTrigger: {
          minH: "{sizes.control.sm}",
        },
      },
      lg: {
        root: {
          w: "min(100%, calc(7 * {sizes.control.lg} + 32px))",
          p: "{spacing.4}",
          fontSize: "{fontSizes.lg}",
        },
        tableCellTrigger: {
          minH: "{sizes.control.lg}",
        },
        prevTrigger: {
          minH: "{sizes.control.lg}",
          minW: "{sizes.control.lg}",
        },
        nextTrigger: {
          minH: "{sizes.control.lg}",
          minW: "{sizes.control.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
