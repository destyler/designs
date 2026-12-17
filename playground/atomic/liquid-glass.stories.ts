import { liquidGlassCSS, mountLiquidGlass, type LiquidGlassMount } from '@destyler-ui/liquid-glass'
import { nativeStory, type Framework } from '../host'

const groups = ['React', 'Vue', 'Svelte', 'Solid'] as const

class LiquidGlassStory extends HTMLElement {
  framework: Framework = 'React'
  #glass?: LiquidGlassMount
  #size?: ResizeObserver
  #initialized = false

  connectedCallback() {
    if (this.#initialized) return
    this.#initialized = true
    const style = document.createElement('style')
    style.textContent = liquidGlassCSS + `
      destyler-liquid-glass-story {display:block;width:min(100%,640px);min-width:0}
      .rd-glass-demo {position:relative;isolation:isolate;border-radius:22px;
        padding:clamp(20px,5vw,40px);color:#102649;overflow:hidden;
        background:linear-gradient(130deg,#deeeff,#e6ddff 55%,#c3f1ef)}
      .rd-glass-demo > canvas {position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}
      .rd-glass-demo {font-family:system-ui,sans-serif}
      .rd-glass-press {display:inline-flex;align-items:center;min-height:52px;padding:0 25px;
        border-radius:36px;border:1px solid rgba(255,255,255,.72);color:#102649;
        font:600 15px/1.2 system-ui,sans-serif;background:rgba(255,255,255,.28);cursor:pointer}
      .rd-glass-press:focus-visible {outline:2px solid #1d4381;outline-offset:4px}
      .rd-glass-demo output {font-size:13px;margin-inline-start:12px}
      .rd-glass-demo h2 {font-size:24px;font-weight:650;margin:0 0 6px}
      .rd-glass-demo p {font-size:14px;line-height:1.45;margin:0 0 20px}
      .rd-glass-demo [data-ready-story]{display:block;margin-block:12px}
      .rd-glass-demo [data-part=label]{color:#102649}
    `
    const surface = document.createElement('section')
    surface.className = 'rd-glass-demo'
    const backdrop = document.createElement('canvas')
    backdrop.setAttribute('aria-hidden', 'true')
    const title = document.createElement('h2')
    title.textContent = 'Liquid Glass'
    const detail = document.createElement('p')
    detail.textContent = 'Move the slider, or use Tab and Space. Glass is decorative; the native controls keep their own behavior.'
    const press = document.createElement('button')
    press.type = 'button'
    press.className = 'rd-glass-press'
    press.setAttribute('data-liquid-glass-target', '')
    press.textContent = 'Press glass'
    const feedback = document.createElement('output')
    feedback.setAttribute('aria-live', 'polite')
    let count = 0
    press.addEventListener('click', () => { feedback.value = `Pressed ${++count}` })
    surface.append(backdrop, title, detail, press, feedback)
    for (const [name, args] of [
      ['Switch', { label: 'Ambient sound' }],
      ['Slider', { label: 'Brightness', defaultValue: 50, step: 5 }],
      ['Checkbox', { label: 'Share with studio' }],
    ] as const) {
      surface.append(nativeStory(name, this.framework, { args, wide: true }).render())
    }
    this.replaceChildren(style, surface)

    const paint = () => {
      const { width, height } = surface.getBoundingClientRect()
      if (!width || !height) return
      const ratio = Math.min(2, devicePixelRatio || 1)
      backdrop.width = Math.round(width*ratio)
      backdrop.height = Math.round(height*ratio)
      const ctx = backdrop.getContext('2d')
      if (!ctx) return
      const fill = ctx.createLinearGradient(0, 0, backdrop.width, backdrop.height)
      fill.addColorStop(0, '#deeeff')
      fill.addColorStop(.54, '#e6ddff')
      fill.addColorStop(1, '#c3f1ef')
      ctx.fillStyle = fill
      ctx.fillRect(0, 0, backdrop.width, backdrop.height)
      ctx.lineWidth = 11 * ratio
      for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = ['#718aff44','#7e95ee33','#32b4c644','#9668df33','#5689f744'][i]
        ctx.beginPath()
        ctx.moveTo(0, (52 + i * 54)*ratio)
        ctx.bezierCurveTo(backdrop.width*.28, (i*30-70)*ratio,
          backdrop.width*.63,(260+i*8)*ratio, backdrop.width,(10+i*49)*ratio)
        ctx.stroke()
      }
      this.#glass?.refresh()
    }
    paint()
    this.#glass = mountLiquidGlass(surface, {
      backdrop,
      targets: '[data-liquid-glass-target], [data-scope=switch][data-part=thumb], [data-scope=slider][data-part=thumb], [data-scope=checkbox][data-part=control]',
    })
    this.#size = new ResizeObserver(paint)
    this.#size.observe(surface)
  }

  disconnectedCallback() {
    this.#glass?.destroy()
    this.#size?.disconnect()
    this.#initialized = false
  }
}
const tag = 'destyler-liquid-glass-story'
if (!customElements.get(tag)) customElements.define(tag, LiquidGlassStory)

function story(framework: typeof groups[number]) {
  return {
    render() {
      const element = document.createElement(tag) as LiquidGlassStory
      element.framework = framework
      return element
    },
  }
}

export default { title: 'Plugins/Liquid Glass', parameters: { layout: 'centered' } }
export const React = story('React')
export const Vue = story('Vue')
export const Svelte = story('Svelte')
export const Solid = story('Solid')
