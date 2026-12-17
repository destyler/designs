import type { Recipe } from "@destyler-ui/system"

export const colorPickerRecipe = {
  slots: [
    "root",
    "control",
    "valueSwatch",
    "swatchFrame",
    "swatchGroup",
    "swatchTrigger",
    "label",
    "input",
    "trigger",
    "positioner",
    "content",
    "panel",
    "area",
    "areaBackground",
    "areaThumb",
    "hueSlider",
    "alphaSlider",
    "channelSliderTrack",
    "channelSliderThumb",
    "footer",
    "actions",
    "clearTrigger",
    "confirmTrigger",
  ],
  base: {
    root: {
      display: "inline-flex",
      alignItems: "center",
      gap: "12px",
      minW: "0",
      maxW: "100%",
      fontFamily: "{fonts.body}",
      color: "{colors.foreground}",
      "&:is([data-disabled],:disabled) > label": {
        opacity: "{opacity.disabled}",
      },
      '&:is([data-disabled],:disabled) [data-part="swatch"]': {
        opacity: "0.3",
      },
    },
    label: {
      color: "{colors.foreground}",
      fontSize: "{fontSizes.md}",
      lineHeight: "24px",
      overflowWrap: "anywhere",
      userSelect: "none",
    },
    control: {
      display: "inline-flex",
      flexShrink: "0",
    },
    trigger: {
      boxSizing: "border-box",
      flex: "none",
      minW: "0",
      minH: "0",
      aspectRatio: "1 / 1",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      p: "4px",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.control}",
      background: "transparent",
      cursor: "pointer",
      outline: "none",
      transition: "border-color 200ms",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      shadow: "{shadows.glassControl}",
      bg: "{colors.controlSurface}",
      color: "{colors.foreground}",
      _reducedMotion: {
        transition: "none",
      },
      "&:hover": {
        borderColor: "{colors.ring}",
      },
      "&[data-state=open]": {
        borderColor: "{colors.primary}",
      },
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        _forcedColors: {
          outlineColor: "Highlight",
        },
      },
      "&:is([data-disabled],:disabled)": {
        opacity: "{opacity.disabled}",
        cursor: "not-allowed",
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
      "@media (hover: hover)": {
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.controlHover}",
        },
      },
    },
    swatchFrame: {
      display: "block",
      w: "100%",
      h: "100%",
      rounded: "2px",
      "&[data-alpha]": {
        backgroundImage:
          "repeating-conic-gradient(#ccc 0% 25%, transparent 0% 50%)",
        backgroundSize: "12px 12px",
      },
    },
    valueSwatch: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      boxSizing: "border-box",
      w: "100%",
      h: "100%",
      border: "1px solid {colors.secondary}",
      rounded: "2px",
      color: "{colors.white}",
      pointerEvents: "none",
      "&[data-empty]": {
        background: "transparent !important",
        color: "{colors.secondary}",
      },
    },
    positioner: {
      zIndex: "{zIndex.modal}",
    },
    content: {
      boxSizing: "border-box",
      display: "block",
      w: "min(326px, calc(100vw - 16px))",
      maxW: "calc(100vw - 16px)",
      maxH: "min(var(--available-height, 100vh), calc(100vh - 16px))",
      overflowY: "auto",
      p: "12px",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.panel}",
      bg: "{colors.popover}",
      color: "{colors.popoverForeground}",
      shadow: "{shadows.glassPanel}",
      fontFamily: "{fonts.body}",
      fontSize: "12px",
      lineHeight: "1",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      backgroundColor: "{colors.popover}",
      backdropFilter: "blur(22px) saturate(155%)",
      WebkitBackdropFilter: "blur(22px) saturate(155%)",
      "&[hidden]": {
        display: "none",
      },
      "&[data-state=open]": {
        animation: "none",
        _reducedMotion: {
          animation: "none",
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
      "@media (prefers-reduced-transparency: reduce)": {
        bg: "{colors.panelSolid}",
        backgroundImage: "none",
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
      },
    },
    panel: {
      display: "grid",
      gridTemplateColumns: "minmax(0, 1fr) 12px",
      gap: "8px",
      marginBottom: "6px",
    },
    area: {
      h: "180px",
      w: "100%",
      cursor: "crosshair",
    },
    areaBackground: {
      w: "100%",
      h: "100%",
    },
    areaThumb: {
      boxSizing: "border-box",
      w: "4px",
      h: "4px",
      rounded: "50%",
      shadow: "{shadows.glassKnob}",
      cursor: "pointer",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      borderColor: "{colors.glassEdge}",
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        _forcedColors: {
          outlineColor: "Highlight",
        },
      },
      _forcedColors: {
        backgroundImage: "none",
        shadow: "none",
      },
    },
    hueSlider: {
      w: "12px",
      h: "180px",
      cursor: "pointer",
    },
    alphaSlider: {
      w: "min(280px, 100%)",
      h: "12px",
      cursor: "pointer",
      marginTop: "6px",
      backgroundImage:
        "repeating-conic-gradient(#ccc 0% 25%, transparent 0% 50%)",
      backgroundSize: "12px 12px",
    },
    channelSliderTrack: {
      w: "100%",
      h: "100%",
      '&[data-channel="hue"][data-orientation="vertical"]': {
        backgroundImage:
          "linear-gradient(to bottom, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%) !important",
      },
    },
    channelSliderThumb: {
      boxSizing: "border-box",
      w: "4px",
      h: "100%",
      transform: "translate(-50%, -50%)",
      border: "1px solid {colors.hairline}",
      rounded: "1px",
      background: "#fff !important",
      shadow: "{shadows.glassKnob}",
      zIndex: "1",
      cursor: "pointer",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      borderColor: "{colors.glassEdge}",
      "&[data-orientation=vertical]": {
        w: "100%",
        h: "4px",
      },
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        _forcedColors: {
          outlineColor: "Highlight",
        },
      },
      _forcedColors: {
        backgroundImage: "none",
        shadow: "none",
      },
    },
    swatchGroup: {
      display: "flex",
      flexWrap: "wrap",
      gap: "8px",
      w: "min(280px, 100%)",
      marginTop: "8px",
      alignItems: "center",
    },
    swatchTrigger: {
      w: "20px",
      h: "20px",
      boxSizing: "border-box",
      p: "0",
      border: "0",
      rounded: "{radii.lg}",
      background: "var(--color)",
      cursor: "pointer",
      transition: "box-shadow 200ms",
      "&[aria-pressed=true]": {
        shadow: "0 0 3px 2px {colors.primary}",
      },
      "&:focus-visible": {
        outline: "2px solid {colors.primary}",
        outlineOffset: "2px",
      },
      "&:is([data-disabled],:disabled)": {
        opacity: "0.3",
        cursor: "not-allowed",
      },
    },
    footer: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: "8px",
      marginTop: "12px",
    },
    actions: {
      display: "inline-flex",
      alignItems: "center",
      gap: "12px",
      flexShrink: "0",
    },
    input: {
      boxSizing: "border-box",
      minW: "0",
      w: "160px",
      maxW: "100%",
      h: "28px",
      flex: "0 1 160px",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.control}",
      color: "{colors.foreground}",
      bg: "{colors.controlSurface}",
      fontSize: "12px",
      px: "7px",
      outline: "none",
      shadow: "{shadows.glassControl}",
      transition: "box-shadow 200ms",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      backgroundColor: "{colors.controlSurface}",
      "&:hover": {
        shadow: "0 0 0 1px {colors.ring} inset",
      },
      "&:focus": {
        shadow: "0 0 0 1px {colors.primary} inset",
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
    clearTrigger: {
      boxSizing: "border-box",
      h: "28px",
      border: "1px solid {colors.glassEdge}",
      p: "5px 11px",
      bg: "transparent",
      color: "{colors.foreground}",
      fontSize: "12px",
      rounded: "{radii.control}",
      cursor: "pointer",
      backgroundImage:
        "linear-gradient(174deg,{colors.glassSheen},transparent 76%)",
      shadow: "{shadows.glassControl}",
      backgroundColor: "{colors.controlSurface}",
      "&:hover": {
        bg: "{colors.mutedSurface}",
      },
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        _forcedColors: {
          outlineColor: "Highlight",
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
      "@media (hover: hover)": {
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.controlHover}",
        },
      },
    },
    confirmTrigger: {
      boxSizing: "border-box",
      h: "28px",
      p: "5px 11px",
      border: "1px solid {colors.glassEdge}",
      rounded: "{radii.control}",
      bg: "{colors.controlSurface}",
      color: "{colors.onPrimary}",
      fontSize: "12px",
      cursor: "pointer",
      backgroundImage:
        "linear-gradient(178deg,rgb(255 255 255 / 28%),transparent 75%)",
      shadow: "{shadows.glassControl}",
      backgroundColor: "{colors.primary}",
      borderColor: "{colors.primary}",
      "&:hover": {
        borderColor: "{colors.primary}",
        color: "{colors.primary}",
      },
      "&:focus-visible": {
        outline: "2px solid {colors.ring}",
        outlineOffset: "2px",
        _forcedColors: {
          outlineColor: "Highlight",
        },
      },
      _forcedColors: {
        backgroundImage: "none",
        bg: "ButtonFace",
        color: "ButtonText",
        borderColor: "ButtonText",
        shadow: "none",
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
      },
      "&:is([data-invalid],[aria-invalid=true])": {
        borderColor: "{colors.destructive}",
      },
      "&:is([aria-expanded=true],[data-state=open])": {
        bg: "{colors.actionHover}",
        color: "{colors.onPrimary}",
      },
      "@media (hover: hover)": {
        "&:not(:disabled,[data-disabled],[aria-disabled=true]):hover": {
          bg: "{colors.actionHover}",
          color: "{colors.onPrimary}",
        },
      },
    },
  },
  variants: {
    size: {
      sm: {
        trigger: {
          w: "{sizes.control.sm}",
          h: "{sizes.control.sm}",
        },
      },
      md: {
        trigger: {
          w: "{sizes.control.md}",
          h: "{sizes.control.md}",
        },
      },
      lg: {
        trigger: {
          w: "{sizes.control.lg}",
          h: "{sizes.control.lg}",
        },
      },
    },
  },
  defaultVariants: {
    size: "md",
  },
} satisfies Recipe
