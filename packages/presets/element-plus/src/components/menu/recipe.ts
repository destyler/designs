import type { Recipe } from "@destyler-ui/system"
import { iconMask } from "../../shared/icons"

/** Theme Chalk: dropdown.scss, dropdown-menu.scss, dropdown-item.scss. */
export const menuRecipe = {
  slots: ["trigger", "positioner", "content", "item", "root"],
  base: {
    root: {
      position: "relative",
      display: "inline-block",
      maxInlineSize: "100%",
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
    trigger: {
      transition:
        "color 100ms, background-color 100ms, border-color 100ms, box-shadow 100ms",
      _reducedMotion: { transition: "none" },
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "{sizes.control.md}",
      paddingInline: "{spacing.3}",
      cursor: "pointer",
      overflowWrap: "anywhere",
      _disabled: {
        cursor: "not-allowed",
        color: "disabledText",
        bg: "disabledBg",
        borderColor: "disabledBorder",
      },
      gap: "5px",
      maxInlineSize: "100%",
      padding: "8px 15px",
      fontSize: "md",
      lineHeight: 1,
      whiteSpace: "normal",
      paddingInlineEnd: "8px",
      "& > span[aria-hidden=true]": {
        flexShrink: 0,
        fontSize: 0,
        lineHeight: 0,
        display: "grid",
        placeItems: "center",
        width: "14px",
        height: "14px",
        "&::after": {
          content: '""',
          display: "block",
          width: "14px",
          height: "14px",
          backgroundColor: "currentColor",
          maskImage: iconMask("ArrowDown"),
          maskSize: "contain",
          maskRepeat: "no-repeat",
          maskPosition: "center",
        },
      },
      height: "auto",
      border: "1px solid {colors.input}",
      borderRadius: "{radii.md}",
      bg: "controlSurface",
      color: "text",
      fontFamily: "{fonts.body}",
      fontWeight: "medium",
      boxShadow: "none",
      outline: "none",
      "@media (hover: hover)": {
        "&:hover:not(:disabled,[data-disabled],[aria-disabled=true])": {
          bg: "primarySoft",
          borderColor: "primaryBorder",
          color: "primary",
        },
      },
      "&:active:not(:disabled,[data-disabled],[aria-disabled=true])": {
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
    },
    // Kit's 4px gutter plus 8px of padding gives Theme Chalk's 12px
    // gutter. Keep the arrow outside the scrollable menu content, and
    // align it toward the trigger rather than the popup's leading edge.
    positioner: {
      zIndex: "{zIndex.modal}",
      boxSizing: "border-box",
      // Menu's unstyled Kit placement is start-aligned. When the panel is
      // narrower than its trigger, center it within that same safe anchor
      // interval without changing Shadcn or shifting a wider panel offscreen.
      "&:has(> [data-placement$=-start])": {
        translate: "max(0px,calc((var(--reference-width,100%) - 100%) / 2)) 0",
        "&:dir(rtl)": {
          translate:
            "min(0px,calc((100% - var(--reference-width,100%)) / 2)) 0",
        },
      },
      "&:has(> [data-placement^=bottom])": {
        paddingBlockStart: "8px",
      },
      "&:has(> [data-placement^=top])": {
        paddingBlockEnd: "8px",
      },
      "&:has(> [data-placement^=bottom]:not([hidden]))::before, &:has(> [data-placement^=top]:not([hidden]))::before":
        {
          content: '""',
          position: "absolute",
          boxSizing: "border-box",
          width: "10px",
          height: "10px",
          insetInlineStart:
            "max(10px,min(calc(50% - 5px),calc(var(--reference-width,100%) / 2 - 5px)))",
          transform: "rotate(45deg)",
          bg: "popover",
          pointerEvents: "none",
          zIndex: 1,
        },
      "&:has(> [data-placement^=bottom]:not([hidden]))::before": {
        insetBlockStart: "3px",
        borderTop: "1px solid {colors.hairline}",
        borderLeft: "1px solid {colors.hairline}",
        borderTopLeftRadius: "2px",
      },
      "&:has(> [data-placement^=top]:not([hidden]))::before": {
        insetBlockEnd: "3px",
        borderBottom: "1px solid {colors.hairline}",
        borderRight: "1px solid {colors.hairline}",
        borderBottomRightRadius: "2px",
      },
      "&:has(> [data-state=open]:not([hidden]))::before": {
        animation: "rd-element-fade-in 300ms cubic-bezier(.23,1,.32,1)",
        _reducedMotion: { animation: "none" },
      },
      "&:has(> [data-state=closed]:not([hidden]))::before": {
        animation:
          "rd-element-fade-out 300ms cubic-bezier(.23,1,.32,1) forwards",
        _reducedMotion: { animation: "none" },
      },
    },
    content: {
      "&[data-state=open]": {
        animation: "rd-element-zoom-in 300ms cubic-bezier(.23,1,.32,1)",
        _reducedMotion: { animation: "none" },
      },
      "&[data-state=closed]:not([hidden])": {
        animation: "rd-element-zoom-out 300ms cubic-bezier(.23,1,.32,1)",
        _reducedMotion: { animation: "none" },
      },
      _reducedMotion: { animation: "none" },
      boxSizing: "border-box",
      minInlineSize: 0,
      maxInlineSize: "min(24rem, 90vw)",
      maxBlockSize:
        "max(0px,calc(var(--available-height,calc(100dvh - 2rem)) - 8px))",
      overflowX: "hidden",
      overflowY: "auto",
      outline: "none",
      transformOrigin: "var(--transform-origin,top)",
      zIndex: "{zIndex.modal}",
      padding: "5px 0",
      inlineSize: "max-content",
      border: "1px solid {colors.hairline}",
      borderRadius: "{radii.md}",
      bg: "popover",
      color: "text",
      boxShadow: "{shadows.overlay}",
      fontFamily: "{fonts.body}",
    },
    item: {
      overflowWrap: "anywhere",
      display: "flex",
      alignItems: "center",
      padding: "5px 16px",
      fontSize: "md",
      lineHeight: "22px",
      color: "text",
      cursor: "pointer",
      whiteSpace: "normal",
      borderRadius: 0,
      outline: "none",
      _highlighted: {
        bg: "primarySoft",
        color: "primary",
      },
      _selected: {
        color: "primary",
        fontWeight: "bold",
      },
      _disabled: {
        color: "disabledText",
        bg: "transparent",
        cursor: "not-allowed",
      },
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          fontSize: "{fontSizes.sm}",
        },
        trigger: {
          minHeight: "{sizes.control.sm}",
          paddingBlock: "4px",
          height: "auto",
          fontSize: "sm",
          paddingInline: "11px",
        },
        content: { padding: "3px 0" },
        item: { padding: "2px 12px", lineHeight: "20px", fontSize: "sm" },
      },
      md: {
        root: {
          fontSize: "{fontSizes.md}",
        },
        trigger: {
          height: "auto",
          minHeight: "{sizes.control.md}",
          fontSize: "md",
          paddingInline: "15px",
        },
      },
      lg: {
        root: {
          fontSize: "{fontSizes.lg}",
        },
        trigger: {
          minHeight: "{sizes.control.lg}",
          height: "auto",
          fontSize: "md",
          paddingInline: "19px",
        },
        content: { padding: "7px 0" },
        item: { padding: "7px 20px", lineHeight: "22px", fontSize: "md" },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
