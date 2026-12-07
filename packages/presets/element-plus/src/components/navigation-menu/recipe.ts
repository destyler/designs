import type { Recipe } from "@destyler-ui/system"
import { iconMask } from "../../shared/icons"

/** Theme Chalk: menu.scss, sub-menu.scss. */
export const navigationMenuRecipe = {
  slots: ["root", "list", "item", "trigger", "content", "panelLinks", "link"],
  base: {
    root: {
      minInlineSize: 0,
      fontFamily: "{fonts.body}",
      color: "foreground",
    },
    list: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "center",
      gap: 0,
      listStyle: "none",
      padding: 0,
      margin: 0,
      justifyContent: "center",
      borderBottom: "1px solid {colors.hairline}",
    },
    item: {
      position: "relative",
      minInlineSize: 0,
      maxInlineSize: "100%",
    },
    trigger: {
      boxSizing: "border-box",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "calc({sizes.control.md} + 4px)",
      paddingInline: "{spacing.3}",
      cursor: "pointer",
      overflowWrap: "anywhere",
      _disabled: {
        cursor: "not-allowed",
        color: "disabledText",
        bg: "disabledBg",
        borderColor: "disabledBorder",
      },
      maxInlineSize: "100%",
      lineHeight: 1,
      textAlign: "start",
      "&[aria-expanded=true]": {
        "& > span[aria-hidden=true]": {
          transform: "rotate(180deg)",
        },
      },
      padding: "0 20px",
      gap: "6px",
      "& > span[aria-hidden=true]": {
        fontSize: 0,
        lineHeight: 0,
        width: "12px",
        height: "12px",
        display: "grid",
        placeItems: "center",
        "&::after": {
          content: '""',
          display: "block",
          width: "12px",
          height: "12px",
          backgroundColor: "currentColor",
          maskImage: iconMask("ArrowDown"),
          maskSize: "contain",
          maskRepeat: "no-repeat",
          maskPosition: "center",
        },
      },
      height: "56px",
      border: 0,
      borderRadius: 0,
      bg: "transparent",
      color: "text",
      fontFamily: "{fonts.body}",
      fontWeight: "medium",
      fontSize: "md",
      whiteSpace: "nowrap",
      boxShadow: "none",
      outline: "none",
      "@media (hover: hover)": {
        _hover: {
          bg: "primarySoft",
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
      _open: {
        color: "primary",
        borderBottom: "2px solid {colors.primary}",
      },
    },
    link: {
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
      maxInlineSize: "100%",
      lineHeight: 1,
      textAlign: "start",
      padding: "0 20px",
      gap: "6px",
      height: "56px",
      border: 0,
      borderRadius: 0,
      bg: "transparent",
      color: "text",
      fontFamily: "{fonts.body}",
      fontWeight: "medium",
      fontSize: "md",
      whiteSpace: "nowrap",
      boxShadow: "none",
      outline: "none",
      "@media (hover: hover)": {
        _hover: {
          bg: "primarySoft",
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
      _open: {
        color: "primary",
        borderBottom: "2px solid {colors.primary}",
      },
    },
    content: {
      padding: "5px 0",
      marginBlockStart: "8px",
      position: "absolute",
      insetBlockStart: "100%",
      insetInlineStart: 0,
      width: "max-content",
      maxInlineSize: "min(24rem,calc(100vw - 24px))",
      zIndex: "{zIndex.modal}",
      boxSizing: "border-box",
      border: "1px solid {colors.hairline}",
      borderRadius: "{radii.md}",
      bg: "popover",
      color: "text",
      boxShadow: "{shadows.overlay}",
      fontFamily: "{fonts.body}",
    },
    panelLinks: {
      display: "flex",
      flexWrap: "wrap",
      alignItems: "stretch",
      gap: 0,
      listStyle: "none",
      padding: 0,
      margin: 0,
      flexDirection: "column",
      "& a": {
        display: "flex",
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
          minHeight: "56px",
          height: "56px",
          padding: "0 20px",
        },
        link: {
          minHeight: "56px",
          height: "56px",
          padding: "0 20px",
        },
      },
      md: {
        root: {
          fontSize: "{fontSizes.md}",
        },
        trigger: {
          height: "56px",
          minHeight: "56px",
          padding: "0 20px",
        },
        link: {
          height: "56px",
          minHeight: "56px",
          padding: "0 20px",
        },
      },
      lg: {
        root: {
          fontSize: "{fontSizes.lg}",
        },
        trigger: {
          minHeight: "56px",
          height: "56px",
          padding: "0 20px",
        },
        link: {
          minHeight: "56px",
          height: "56px",
          padding: "0 20px",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
