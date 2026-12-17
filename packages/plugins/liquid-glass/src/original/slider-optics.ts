// Default RangeSlider optics from MIT Liquid Glass at eb79ea7.
import { drawTrack } from "./draw"
import {
  PRESS,
  pressedLens,
  saturate,
  sliderOptics,
  stepSpring,
} from "./physics"
import type { GlassViewSpec } from "./runtime"

const REST = { w: 132, h: 68 }
const HELD = { w: 245, h: 120 }
const OPTICS = {
  ...sliderOptics,
  refraction: 37,
  dispersion: 0.12,
  rimIntensity: 0.55,
  magnification: 0,
}
export const sliderTrackHeight = { sm: 8, md: 12, lg: 18, xl: 26 }
export const sliderMargin = { x: 80, top: 80, bottom: 220 }

export function rangeOptics(
  areaWidth: () => number,
  height: number,
  fraction: () => number,
  pressed: () => boolean,
): GlassViewSpec & { hitsLens(x: number): boolean } {
  const unit = height / 32
  const f = { x: fraction(), v: 0 }
  const p = { x: 0, v: 0 }
  let stretch = 0
  const length = () => Math.max(areaWidth() / unit, 1)
  const center = () => {
    const units = length()
    const lens = pressedLens(p.x, REST, HELD, 1, OPTICS)
    const pc = saturate(p.x)
    const inset = lens.hx * (1 - 0.44 * pc)
    const x = Math.min(units - inset, Math.max(inset, f.x * units - 22 * pc))
    return { lens, x }
  }
  return {
    hitsLens(x) {
      const current = center()
      return Math.abs(x / unit - current.x) <= current.lens.hx + 8
    },
    unit,
    get width() {
      return areaWidth() + sliderMargin.x * 2 * unit
    },
    height: (sliderMargin.top + sliderMargin.bottom) * unit,
    cursorLight: true,
    step(dt, reduced) {
      const target = fraction()
      const press = Number(pressed())
      if (reduced) {
        Object.assign(f, { x: target, v: 0 })
        Object.assign(p, { x: press, v: 0 })
        stretch = 0
        return false
      }
      const moving = stepSpring(f, target, 30, 1, dt)
      const targetStretch = Math.max(
        -0.04,
        Math.min(0.04, f.v * length() * 9e-5),
      )
      stretch += (targetStretch - stretch) * Math.min(1, dt * 18)
      const pressing = stepSpring(p, press, PRESS.omega, PRESS.zeta, dt)
      return moving || pressing || Math.abs(stretch) > 1e-4
    },
    draw(bg, _fg, tokens) {
      const units = length()
      drawTrack(bg, {
        x: sliderMargin.x * unit,
        y: sliderMargin.top * unit,
        length: areaWidth(),
        height,
        fillEnd: (sliderMargin.x + f.x * units) * unit,
        track: tokens.track,
        accent: tokens.accent,
      })
      const { lens, x } = center()
      return {
        ...lens,
        x: sliderMargin.x + x,
        y: sliderMargin.top,
        stretchX: 1 + Math.abs(stretch),
        stretchY: 1 - Math.abs(stretch) * 0.45,
        shiftX: stretch * -60,
        frostCenter: "#ffffff",
        frostEdge: "#e9ebef",
      }
    },
  }
}
