import type { Recipe } from "@destyler-ui/system"

export const toastRecipe = {
  slots: ["root", "title", "description", "closeTrigger", "region", "body"],
  base: {
    region: {
      zIndex: "{zIndex.toast} !important",
      "@media (min-width: 601px)": {
        bottom: "max(env(safe-area-inset-bottom,0px),24px) !important",
        insetInlineEnd:
          "calc(env(safe-area-inset-right,0px) + 24px) !important",
      },
      "&:not([data-rd-toast-expanded]):not(:focus-within) [data-scope=toast][data-part=root][data-sibling][data-mounted][data-state=open]":
        {
          transform:
            "translateY(calc(-14px * var(--index) - var(--first-height) * 0.025 * var(--index)))",
          inlineSize: "calc(100% - 5% * var(--index))",
          insetInlineEnd: "calc(2.5% * var(--index))",
          h: "calc(var(--first-height) * (1 - 0.05 * var(--index)))",
        },
      "&:not([data-rd-toast-expanded]):not(:focus-within) [data-scope=toast][data-part=root][data-sibling][data-mounted][data-state=open] > :not([data-ghost])":
        {
          opacity: "0",
          pointerEvents: "none",
        },
      "&:not([data-rd-toast-expanded]):not(:focus-within) [data-scope=toast][data-part=root][data-sibling][data-mounted][data-state=open]::before":
        {
          opacity: "0",
        },
    },
    root: {
      boxSizing: "border-box",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.panel}",
      background: "{colors.popover}",
      color: "{colors.popoverForeground}",
      shadow: "{shadows.glassPanel}",
      fontFamily: "{fonts.body}",
      overflowWrap: "anywhere",
      display: "grid",
      gridTemplateColumns: "minmax(0,1fr)",
      alignItems: "start",
      gap: "0",
      inlineSize: "100%",
      transform: "translate(var(--x,0px), var(--y,0px))",
      opacity: "var(--opacity,1)",
      zIndex: "var(--z-index,1)",
      position: "relative",
      transitionProperty:
        "transform,opacity,height,inline-size,inset-inline-end,box-shadow",
      transitionDuration: "400ms,400ms,400ms,400ms,400ms,200ms",
      transitionTimingFunction: "ease",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      bg: "{colors.popover}",
      backdropFilter: "blur(22px) saturate(155%)",
      WebkitBackdropFilter: "blur(22px) saturate(155%)",
      "&[data-type=success]": {
        borderInlineStart: "1px solid {colors.hairline}",
      },
      "&[data-state=closed]": {
        visibility: "hidden",
      },
      _reducedMotion: {
        transition: "none",
      },
      "&[data-rd-toast-tone]": {
        gridTemplateColumns: "16px minmax(0,1fr)",
        alignItems: "center",
        columnGap: "6px",
      },
      "&[data-rd-toast-tone=success]::before": {
        content: '""',
        display: "block",
        w: "16px",
        h: "16px",
        bg: "currentColor",
        maskImage:
          'url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M12%202a10%2010%200%201%200%200%2020%2010%2010%200%200%200%200-20%20M9%2012l2%202%204-4%22%2F%3E%3C%2Fsvg%3E")',
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      },
      "&[data-rd-toast-tone=info]::before": {
        content: '""',
        display: "block",
        w: "16px",
        h: "16px",
        bg: "currentColor",
        maskImage:
          'url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M12%2016v-4%20M12%208h.01%20M12%202a10%2010%200%201%200%200%2020%2010%2010%200%200%200%200-20%22%2F%3E%3C%2Fsvg%3E")',
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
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
      "@media (prefers-reduced-transparency: reduce)": {
        bg: "{colors.panelSolid}",
        backgroundImage: "none",
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
      },
    },
    title: {
      fontWeight: "{fontWeights.medium}",
      overflowWrap: "anywhere",
      fontSize: "13px",
      lineHeight: "1.5",
    },
    description: {
      color: "{colors.toastDescription}",
      fontSize: "13px",
      lineHeight: "1.4",
      overflowWrap: "anywhere",
    },
    closeTrigger: {
      boxSizing: "border-box",
      minInlineSize: "24px",
      p: "0",
      border: "0",
      rounded: "999px",
      background: "transparent",
      color: "inherit",
      cursor: "pointer",
      position: "absolute",
      insetBlockStart: "-9px",
      insetInlineStart: "-9px",
      w: "24px",
      h: "24px",
      minBlockSize: "24px",
      display: "grid",
      placeItems: "center",
      fontSize: "0",
      bg: "transparent",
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
      "& > span": {
        display: "none",
      },
      "&::before": {
        content: '""',
        position: "absolute",
        w: "20px",
        h: "20px",
        border: "1px solid {colors.hairline}",
        rounded: "50%",
        bg: "{colors.popover}",
      },
      "&::after": {
        content: '""',
        display: "block",
        w: "12px",
        h: "12px",
        bg: "currentColor",
        maskImage:
          'url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22black%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M18%206%206%2018%20M6%206%2018%2018%22%2F%3E%3C%2Fsvg%3E")',
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
        position: "relative",
      },
      "&:hover": {
        bg: "{colors.glassSelected}",
      },
    },
    body: {
      minInlineSize: "0",
      overflowWrap: "anywhere",
      display: "flex",
      flexDirection: "column",
      gap: "2px",
    },
  },
  variants: {
    size: {
      sm: {
        region: {
          inlineSize: "min(18rem, calc(100vw - 2rem))",
        },
        root: {
          p: "{spacing.sm}",
          fontSize: "{fontSizes.sm}",
        },
        closeTrigger: {
          minBlockSize: "{sizes.control.sm}",
          fontSize: "{fontSizes.sm}",
        },
      },
      md: {
        region: {
          inlineSize: "min(356px,calc(100vw - 2rem))",
        },
        root: {
          p: "16px",
          fontSize: "13px",
          lineHeight: "18px",
        },
        closeTrigger: {
          minBlockSize: "24px",
          fontSize: "0",
          minH: "24px",
        },
      },
      lg: {
        region: {
          inlineSize: "min(26rem, calc(100vw - 2rem))",
        },
        root: {
          p: "{spacing.lg}",
          fontSize: "{fontSizes.lg}",
        },
        closeTrigger: {
          minBlockSize: "{sizes.control.lg}",
          fontSize: "{fontSizes.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
