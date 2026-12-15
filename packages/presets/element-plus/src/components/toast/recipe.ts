import type { Recipe } from "@destyler-ui/system"
import { iconMask } from "../../shared/icons"

/** Theme Chalk: notification.scss, message.scss. */
export const toastRecipe = {
  slots: ["root", "title", "description", "closeTrigger", "region", "body"],
  base: {
    region: {
      zIndex: "{zIndex.toast} !important",
      "@media (min-width: 601px)": {
        bottom: "max(env(safe-area-inset-bottom,0px),16px) !important",
        insetInlineEnd:
          "calc(env(safe-area-inset-right,0px) + 16px) !important",
      },
      // Keep Theme Chalk's full 16px separation. Switch to actual scroll
      // layout only when the measured intrinsic stack cannot fit. Unlike
      // compacting siblings, scrolling preserves all content and controls.
      rowGap: "16px",
      "--rd-toast-stack-top-inset": "16px",
      "&[data-rd-toast-overflow]": {
        flexDirection: "column-reverse !important",
        maxBlockSize:
          "max(0px,calc(100dvh - max(env(safe-area-inset-bottom,0px),16px) - var(--rd-toast-stack-top-inset)))",
        overflowY: "auto",
        overflowX: "hidden",
        overscrollBehavior: "contain",
        // Max-content includes a classical scrollbar gutter without
        // shrinking the cards. Keep the cards' regular right inset while
        // the gutter extends into the available outer margin.
        inlineSize: "max-content !important",
        insetInlineEnd:
          "max(0px,calc(env(safe-area-inset-right,0px) + 16px - var(--rd-toast-scrollbar-width,0px))) !important",
        scrollbarWidth: "thin",
        scrollbarColor: "{colors.secondary} transparent",
        pointerEvents: "auto !important",
        "& [data-scope=toast][data-part=root]": {
          position: "relative !important",
          flexShrink: 0,
          transform: "none",
        },
        // The primitive's invisible hover bridges deliberately extend beyond
        // each absolute card. A scroll region already receives pointer events
        // across its gaps, so don't let those bridges inflate scroll bounds.
        "& [data-ghost]": { display: "none" },
      },
    },
    root: {
      transition:
        "opacity 300ms, transform 300ms, left 300ms, right 300ms, top 400ms, bottom 300ms, height 300ms, inline-size 300ms",
      "&[data-mounted][data-state=open]:not([data-sibling])": {
        animation: "rd-element-notification-in 300ms ease",
        _reducedMotion: { animation: "none" },
      },
      _reducedMotion: { transition: "none", animation: "none" },
      boxSizing: "border-box",
      fontFamily: "{fonts.body}",
      overflowWrap: "anywhere",
      display: "grid",
      gridTemplateColumns: "minmax(0,1fr)",
      alignItems: "start",
      gap: "8px",
      inlineSize: "100%",
      // Kit already measures a 14px gap. Add the remaining two pixels per
      // stack index without affecting the shared controller or Shadcn preset.
      transform:
        "translate(var(--x,0px), calc(var(--y,0px) - 2px * var(--index,0)))",
      zIndex: "var(--z-index,1)",
      "&[data-state=closed]": {
        pointerEvents: "none",
        animation: "rd-element-fade-out 300ms ease forwards",
        _reducedMotion: { animation: "none", visibility: "hidden" },
      },
      position: "relative",
      "&:not([data-rd-toast-tone]) [data-rd-slot=toast-body]": {
        marginInlineStart: "13px",
      },
      "&[data-rd-toast-tone]": {
        gridTemplateColumns: "24px minmax(0,1fr)",
        alignItems: "start",
        columnGap: "13px",
      },
      "&[data-rd-toast-tone=success]::before": {
        content: '""',
        display: "block",
        width: "24px",
        height: "24px",
        bg: "success",
        maskImage: iconMask("CircleCheckFilled"),
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      },
      "&[data-rd-toast-tone=info]::before": {
        content: '""',
        display: "block",
        width: "24px",
        height: "24px",
        bg: "info",
        maskImage: iconMask("InfoFilled"),
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
      },
      color: "text",
      border: "1px solid {colors.primaryWash}",
      borderRadius: "8px",
      bg: "popover",
      boxShadow: "{shadows.overlay}",
      padding: "14px 26px 14px 13px",
      width: "330px",
      maxWidth: "calc(100vw - 32px)",
    },
    title: {
      overflowWrap: "anywhere",
      fontSize: "16px",
      lineHeight: "24px",
      fontWeight: "bold",
      color: "foreground",
    },
    description: {
      fontSize: "md",
      lineHeight: "24px",
      overflowWrap: "anywhere",
      color: "text",
      margin: "6px 0 0",
    },
    closeTrigger: {
      boxSizing: "border-box",
      minInlineSize: "24px",
      padding: 0,
      cursor: "pointer",
      position: "absolute",
      insetBlockStart: "14px",
      insetInlineEnd: "11px",
      width: "24px",
      height: "24px",
      minBlockSize: "24px",
      display: "inline-flex",
      placeItems: "center",
      fontSize: "md",
      "& > span": {
        display: "none",
      },
      "&::before": {
        content: '""',
        position: "absolute",
        width: "20px",
        height: "20px",
      },
      "&::after": {
        content: '""',
        display: "block",
        width: "16px",
        height: "16px",
        backgroundColor: "currentColor",
        maskImage: iconMask("Close"),
        maskSize: "contain",
        maskRepeat: "no-repeat",
        maskPosition: "center",
        position: "relative",
      },
      alignItems: "center",
      justifyContent: "center",
      gap: "6px",
      border: 0,
      borderRadius: "{radii.md}",
      bg: "transparent",
      color: "secondary",
      fontFamily: "{fonts.body}",
      fontWeight: "medium",
      lineHeight: 1,
      whiteSpace: "nowrap",
      boxShadow: "none",
      outline: "none",
      "@media (hover: hover)": {
        _hover: {
          color: "text",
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
        cursor: "not-allowed",
        color: "disabledText",
        bg: "disabledBg",
        borderColor: "disabledBorder",
      },
    },
    body: {
      minInlineSize: 0,
      overflowWrap: "anywhere",
      display: "flex",
      flexDirection: "column",
      gap: 0,
      marginInlineEnd: "8px",
    },
  },
  variants: {
    size: {
      sm: {
        region: {
          inlineSize: "min(18rem, calc(100vw - 2rem))",
        },
        root: {
          padding: "14px 26px 14px 13px",
          fontSize: "14px",
        },
        closeTrigger: {
          minBlockSize: "24px",
          fontSize: "sm",
          height: "24px",
          minHeight: "24px",
          paddingInline: 0,
        },
      },
      md: {
        region: {
          inlineSize: "min(330px,calc(100vw - 2rem))",
        },
        root: {
          padding: "14px 26px 14px 13px",
          fontSize: "md",
          lineHeight: "24px",
        },
        closeTrigger: {
          minBlockSize: "24px",
          fontSize: "md",
          minHeight: "24px",
          height: "24px",
          paddingInline: 0,
        },
      },
      lg: {
        region: {
          inlineSize: "min(26rem, calc(100vw - 2rem))",
        },
        root: {
          padding: "14px 26px 14px 13px",
          fontSize: "14px",
        },
        closeTrigger: {
          minBlockSize: "24px",
          fontSize: "md",
          height: "24px",
          minHeight: "24px",
          paddingInline: 0,
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
