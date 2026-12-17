import type { GlassTokens } from "./tokens"
// Motion and scene drawing ported from the MIT upstream Switch and Checkbox
// at eb79ea7. Its control renderer is deliberately shared without retuning.
import { drawTrack, roundRect, scaleOptics } from "./draw"
import {
  PRESS,
  pressedLens,
  saturate,
  sliderOptics,
  stepSpring,
} from "./physics"

export const switchGeometry = {
  track: 137,
  height: 60,
  knob: 81,
  knobHeight: 51,
  pad: 4.5,
  x: 60,
  top: 50,
  bottom: 130,
}
export const checkboxGeometry = { box: 100, x: 40, top: 40, bottom: 120 }
export const switchWidths = { sm: 22, md: 28, lg: 36 }
export const checkboxWidths = { sm: 18, md: 22, lg: 28 }

export function switchOptics(
  pixels: number,
  checked: () => boolean,
  pressed: () => boolean,
  drag: () => number | null,
) {
  const { track, height, knob, knobHeight, pad, x, top, bottom } =
    switchGeometry
  const unit = pixels / height
  const travel = track - knob - 2 * pad
  const pos = { x: Number(checked()), v: 0 }
  const press = { x: 0, v: 0 }
  return {
    unit,
    width: (track + 2 * x) * unit,
    height: (height + top + bottom) * unit,
    cursorLight: true,
    step(dt: number, reduced: boolean) {
      const dragged = drag()
      const target = dragged ?? Number(checked())
      if (reduced) {
        Object.assign(pos, { x: target, v: 0 })
        Object.assign(press, { x: Number(pressed()), v: 0 })
        return false
      }
      const travelling = dragged === null && Math.abs(pos.x - target) > 0.08
      const a =
        dragged === null
          ? stepSpring(pos, target, 15, 0.7, dt)
          : stepSpring(pos, target, 40, 1, dt)
      const b = stepSpring(
        press,
        pressed() || travelling ? 1 : 0,
        PRESS.omega,
        PRESS.zeta,
        dt,
      )
      return a || b
    },
    draw(
      bg: CanvasRenderingContext2D,
      _fg: CanvasRenderingContext2D,
      tokens: GlassTokens,
    ) {
      drawTrack(bg, {
        x: x * unit,
        y: (top + height / 2) * unit,
        length: track * unit,
        height: pixels,
        fillEnd: (x + track) * unit,
        track: tokens.track,
        accent: tokens.accent,
        fillOpacity: saturate(pos.x),
      })
      const scale = 1.55
      const optics = {
        ...scaleOptics(sliderOptics, (knobHeight * scale) / 120),
        refraction: 26,
        cornerRadius: 999,
      }
      const lens = pressedLens(
        press.x,
        { w: knob, h: knobHeight },
        { w: knob * scale, h: knobHeight * scale },
        1,
        optics,
      )
      return {
        ...lens,
        x: x + pad + knob / 2 + pos.x * travel,
        y: top + height / 2,
        stretchX: 1,
        stretchY: 1,
        shiftX: 0,
        frostCenter: "#ffffff",
        frostEdge: "#e9ebef",
      }
    },
  }
}

export function checkboxOptics(
  box: number,
  checked: () => boolean,
  pressed: () => boolean,
  circle: boolean,
) {
  const { box: base, x, top, bottom } = checkboxGeometry
  const unit = box / base
  const radius = circle ? 50 : 30
  const cap = 1.2
  const swell = 1.18
  const fill = { x: Number(checked()), v: 0 }
  const press = { x: 0, v: 0 }
  return {
    unit,
    width: (base + 2 * x) * unit,
    height: (base + top + bottom) * unit,
    cursorLight: true,
    step(dt: number, reduced: boolean) {
      if (reduced) {
        Object.assign(fill, { x: Number(checked()), v: 0 })
        Object.assign(press, { x: Number(pressed()), v: 0 })
        return false
      }
      const a = stepSpring(fill, Number(checked()), 18, 1, dt)
      const b = stepSpring(
        press,
        Number(pressed()),
        PRESS.omega,
        PRESS.zeta,
        dt,
      )
      return a || b
    },
    draw(
      bg: CanvasRenderingContext2D,
      _fg: CanvasRenderingContext2D,
      tokens: GlassTokens,
    ) {
      const [left, y] = [x * unit, top * unit]
      const r = radius * unit
      roundRect(bg, left, y, box, box, r)
      bg.fillStyle = tokens.well
      bg.fill()
      const progress = saturate(fill.x)
      if (progress > 0) {
        bg.save()
        bg.globalAlpha = progress
        roundRect(bg, left, y, box, box, r)
        bg.fillStyle = tokens.accent
        bg.fill()
        if (progress > 0.02) {
          const [cx, cy] = [left + box / 2, y + box / 2]
          const pts = [
            [-0.27, 0.02],
            [-0.08, 0.2],
            [0.29, -0.2],
          ].map(([a, b]) => [cx + a * box, cy + b * box])
          const length =
            Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) +
            Math.hypot(pts[2][0] - pts[1][0], pts[2][1] - pts[1][1])
          bg.save()
          bg.strokeStyle = "#ffffff"
          bg.lineWidth = box * 0.13
          bg.lineCap = "round"
          bg.lineJoin = "round"
          bg.setLineDash([length, length])
          bg.lineDashOffset = length * (1 - progress)
          bg.beginPath()
          bg.moveTo(pts[0][0], pts[0][1])
          bg.lineTo(pts[1][0], pts[1][1])
          bg.lineTo(pts[2][0], pts[2][1])
          bg.stroke()
          bg.restore()
        }
        bg.restore()
      }
      const scaled = scaleOptics(sliderOptics, (base * cap * swell) / 120)
      const optics = {
        ...scaled,
        restRefraction: scaled.refraction * 0.55,
        cornerRadius: radius * cap * swell,
      }
      const lens = pressedLens(
        press.x,
        { w: base * cap, h: base * cap },
        { w: base * cap * swell, h: base * cap * swell },
        0,
        optics,
      )
      lens.radius = radius * (lens.hy / (base / 2))
      return {
        ...lens,
        x: x + base / 2,
        y: top + base / 2,
        stretchX: 1,
        stretchY: 1,
        shiftX: 0,
      }
    },
  }
}
