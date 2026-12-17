import type { SystemPlugin } from "@destyler-ui/system"

export { mountLiquidGlass } from "./mount"
export type { LiquidGlassOptions, LiquidGlassMount } from "./mount"

export const liquidGlassCSS = `
:where([data-liquid-glass-positioned]){position:relative}
[data-liquid-glass="webgl"]{isolation:isolate}
[data-liquid-glass="fallback"]{
  backdrop-filter:blur(8px) saturate(1.18);
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.5), 0 2px 8px rgba(0,0,0,.17);
}
[data-liquid-glass]>.rd-liquid-glass-lens{
  pointer-events:none;position:absolute;inset:0;width:100%;height:100%;
  margin:0;z-index:-1;display:none;border-radius:inherit;
}
[data-liquid-glass="webgl"]>.rd-liquid-glass-lens{display:block}
@media (forced-colors:active){
  [data-liquid-glass]>.rd-liquid-glass-lens{display:none}
  [data-liquid-glass="fallback"]{backdrop-filter:none;box-shadow:none}
}
`

/** Opt-in visual plugin; attaching a lens is an independent browser operation. */
export default function LiquidGlass(): SystemPlugin {
  return {
    name: "liquid-glass",
    transformCSS: (css) => css + liquidGlassCSS,
  }
}
