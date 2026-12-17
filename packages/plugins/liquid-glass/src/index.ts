import type { SystemPlugin } from "@destyler-ui/system"

export { mountLiquidGlass } from "./mount"
export { mountOriginalGlassToggle } from "./original/toggles"
export type { OriginalGlassSliderPointer } from "./original/slider"
export { mountOriginalGlassSlider } from "./original/slider"

/** Load the original Button engine only when requested. */
export async function mountOriginalGlassButton(
  host: HTMLButtonElement,
  scene: HTMLElement,
  options?: { tint?: number },
) {
  const button = await import("./original/button/mount")
  return button.mountOriginalGlassButton(host, scene, options)
}
export type { LiquidGlassOptions, LiquidGlassMount } from "./mount"

export const liquidGlassCSS = `


.rd-original-glass-button{position:relative;isolation:isolate;display:inline-flex;flex:none;align-items:center;justify-content:center;align-self:start;justify-self:start;
  cursor:pointer;box-sizing:border-box;height:40px;gap:8px;padding-inline:20px;white-space:nowrap;user-select:none;
  border:1px solid rgb(0 0 0/.1);border-radius:9999px;background:rgb(255 255 255/.6);color:#171717;
  font:600 14px/20px system-ui,sans-serif;box-shadow:0 1px 2px rgb(0 0 0/.05);backdrop-filter:blur(12px)}
.rd-original-glass-button:focus-visible{outline:2px solid #3291ff;outline-offset:2px}
.rd-original-glass-button:disabled{opacity:.4;cursor:not-allowed}
.rd-original-glass-button[data-glass-tone=dark]{color:white}
.rd-original-glass-button[data-glass-ready]{background:transparent;border-color:transparent;backdrop-filter:none;box-shadow:none}
.rd-original-glass-button-canvas{position:absolute;z-index:-1;pointer-events:none;max-width:none;width:0;height:0}
.rd-original-glass-toggle{position:absolute;pointer-events:none;z-index:1;max-width:none;visibility:hidden}
[data-liquid-glass-original][data-liquid-glass-original]{
  position:relative;display:inline-flex;flex:none;overflow:visible;box-sizing:border-box;
  width:var(--rd-original-glass-width);height:var(--rd-original-glass-height);
  border-radius:var(--rd-original-glass-radius);border:0;background:transparent;box-shadow:none;
}
[data-liquid-glass-original="switch"]{touch-action:none}
[data-liquid-glass-original]>:not(.rd-original-glass-toggle){opacity:0}
[data-liquid-glass-original]>.rd-original-glass-toggle{visibility:visible}

.rd-original-glass-slider{position:absolute;pointer-events:none;z-index:1;max-width:none;visibility:hidden}
[data-liquid-glass-original-slider][data-liquid-glass-original-slider]{
  position:relative;overflow:visible;min-height:var(--rd-original-glass-height);cursor:grab;touch-action:pan-y;
}
[data-liquid-glass-original-slider]:active{cursor:grabbing}
[data-liquid-glass-original-slider] :is([data-part=track],[data-part=thumb]){opacity:0}
[data-liquid-glass-original-slider]>.rd-original-glass-slider{visibility:visible}
[data-liquid-glass-original-slider]:has(:focus-visible){outline:2px solid #3291ff;outline-offset:4px;border-radius:100px}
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
