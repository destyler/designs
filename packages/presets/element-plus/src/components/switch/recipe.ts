import type { Recipe } from "@destyler-ui/system"

/** Theme Chalk: switch.scss. */
export const switchRecipe = {
  slots: ["root", "control", "thumb", "label", "description", "error"],
  base: {
    root: {
      display: "inline-flex",
      alignItems: "center",
      gap: "10px",
      fontFamily: "{fonts.body}",
      maxWidth: "100%",
      minWidth: 0,
      position: "relative",
      cursor: "pointer",
      _disabled: {
        opacity: "disabled",
        cursor: "not-allowed",
      },
      color: "foreground",
      _inputFocus: {
        outline: "2px solid {colors.primaryLight5}",
        outlineOffset: "1px",
        _forcedColors: {
          outline: "2px solid Highlight",
        },
      },
    },
    control: {
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      flex: "none",
      paddingInline: "1px",
      bg: "switchOff",
      border: "1px solid {colors.switchOff}",
      borderRadius: "999px",
      _checked: {
        bg: "primary",
        borderColor: "primary",
      },
      transition: "background-color 300ms,border-color 300ms",
      _reducedMotion: { transition: "none" },
    },
    thumb: {
      transition: "transform 300ms, background-color 300ms",
      _reducedMotion: { transition: "none" },
      flex: "none",
      pointerEvents: "none",
      _checked: {
        bg: "switchThumbChecked",
        transform:
          "translateX(calc(var(--rd-switch-track) - var(--rd-switch-thumb) - 4px))",
      },
      "&:dir(rtl)[data-state=checked]": {
        transform:
          "translateX(calc(var(--rd-switch-thumb) - var(--rd-switch-track) + 4px))",
      },
      bg: "switchThumb",
      borderRadius: "50%",
    },
    label: {
      transition: "color 200ms",
      _reducedMotion: { transition: "none" },
      overflowWrap: "anywhere",
      lineHeight: "24px",
      userSelect: "none",
      fontSize: "md",
      fontWeight: "normal",
      color: "text",
      _invalid: {
        color: "destructive",
      },
      _disabled: {
        color: "disabledText",
      },
    },
    description: {
      margin: 0,
      fontSize: "sm",
      lineHeight: 1.5,
      color: "secondary",
    },
    error: {
      marginBlockStart: "4px",
      fontSize: "sm",
      lineHeight: 1.5,
      color: "destructive",
      margin: 0,
    },
  },
  variants: {
    size: {
      sm: {
        root: {
          minH: "{sizes.control.sm}",
        },
        control: {
          w: "switchTrack.sm",
          h: "switchHeight.sm",
          "--rd-switch-track": "{sizes.switchTrack.sm}",
          "--rd-switch-thumb": "{sizes.switchThumb.sm}",
        },
        thumb: {
          w: "switchThumb.sm",
          h: "switchThumb.sm",
        },
        label: {
          fontSize: "sm",
        },
      },
      md: {
        root: {
          minH: "{sizes.control.md}",
        },
        control: {
          w: "switchTrack.md",
          h: "switchHeight.md",
          "--rd-switch-track": "{sizes.switchTrack.md}",
          "--rd-switch-thumb": "{sizes.switchThumb.md}",
        },
        thumb: {
          w: "switchThumb.md",
          h: "switchThumb.md",
        },
        label: {
          fontSize: "md",
        },
      },
      lg: {
        root: {
          minH: "{sizes.control.lg}",
        },
        control: {
          w: "switchTrack.lg",
          h: "switchHeight.lg",
          "--rd-switch-track": "{sizes.switchTrack.lg}",
          "--rd-switch-thumb": "{sizes.switchThumb.lg}",
        },
        thumb: {
          w: "switchThumb.lg",
          h: "switchThumb.lg",
        },
        label: {
          fontSize: "lg",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
