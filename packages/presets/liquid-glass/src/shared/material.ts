import type { Style } from "@destyler-ui/system"

export const glassSheen =
  "linear-gradient(174deg,{colors.glassSheen},transparent 76%)"

export const glassPanelBlur = {
  backdropFilter: "blur(22px) saturate(155%)",
  WebkitBackdropFilter: "blur(22px) saturate(155%)",
} satisfies Style

const noBackdropFilter = {
  backdropFilter: "none",
  WebkitBackdropFilter: "none",
} satisfies Style

export const forcedGlassSurface = {
  backgroundImage: "none",
  bg: "Canvas",
  color: "CanvasText",
  borderColor: "ButtonText",
  shadow: "none",
  ...noBackdropFilter,
} satisfies Style

export const forcedGlassButton = {
  ...forcedGlassSurface,
  bg: "ButtonFace",
  color: "ButtonText",
} satisfies Style

export const solidGlassPanel = {
  bg: "{colors.panelSolid}",
  backgroundImage: "none",
  ...noBackdropFilter,
} satisfies Style

export const solidGlassTooltip = {
  ...solidGlassPanel,
  bg: "{colors.tooltipSolid}",
} satisfies Style
