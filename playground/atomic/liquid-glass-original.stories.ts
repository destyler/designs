import { liquidGlassCSS, mountOriginalGlassButton, mountOriginalGlassSlider, mountOriginalGlassToggle } from '@destyler-ui/liquid-glass'
import { nativeStory, type Framework } from '../host'

const themeCSS = `
  .rd-glass-reference { display: grid; gap: 28px; padding: 36px; width: min(392px, 90vw); box-sizing:border-box;
    font-family: system-ui, sans-serif; }
  .rd-glass-reference [data-scope=switch][data-part=root],
  .rd-glass-reference [data-scope=checkbox][data-part=root]{
    display: inline-flex; align-items:center; gap:12px; min-height:22px;
  }
  .rd-glass-reference [data-part=label]{font-size:13px;font-weight:500;line-height:20px}
  .rd-glass-reference [data-part=description]{font-size:12px;line-height:16px}
  .rd-glass-button-scene {position:relative;isolation:isolate;display:flex;align-items:center;justify-content:center;
    height:288px;width:min(520px,100%);background:white}
  .rd-glass-button-grid{position:absolute;left:50%;top:50%;z-index:-1;display:grid;
    grid-template-columns:repeat(13,40px);transform:translate(-50%,-50%);pointer-events:none}
  .rd-glass-button-grid span {height:40px;width:40px;box-sizing:border-box;border-top:1px solid rgb(0 0 0/.1);
    border-left:1px solid rgb(0 0 0/.1)}
  .rd-glass-button-scene .rd-original-glass-button {height:64px;align-self:center;padding:0 32px;gap:10px;
    font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue","Noto Sans",Arial,sans-serif,
    "Apple Color Emoji","Segoe UI Emoji","Segoe UI Symbol","Noto Color Emoji";
    font-size:18px;line-height:28px}
  .rd-glass-button-scene output {position:absolute;bottom:4px;left:0;font-size:12px}
  @media (prefers-color-scheme: dark) {
    .rd-glass-button-scene {background:#17181c}
    .rd-glass-button-grid span {border-color:rgb(255 255 255/.1)}
  }
`

const sliderRequests = new WeakMap<HTMLElement,(value:number)=>void>()

function demo(framework: Framework) {
  return {
    render() {
      const root = document.createElement('destyler-liquid-glass-original')
      const frame = document.createElement('section')
      const style = document.createElement('style')
      const title = document.createElement('h2')
      title.textContent = 'Liquid Glass: original control optics'
      frame.className = 'rd-glass-reference'
      frame.style.background = '#fff'
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'rd-original-glass-button'
      const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      icon.setAttribute('viewBox','0 0 24 24')
      icon.setAttribute('width','20')
      icon.setAttribute('height','20')
      icon.setAttribute('aria-hidden','true')
      const triangle=document.createElementNS(icon.namespaceURI,'path')
      triangle.setAttribute('d','M7 4.5a1 1 0 0 1 1.5-.85l12 7.5a1 1 0 0 1 0 1.7l-12 7.5A1 1 0 0 1 7 19.5z')
      triangle.setAttribute('fill','none')
      triangle.setAttribute('stroke','currentColor')
      triangle.setAttribute('stroke-width','1.5')
      icon.append(triangle)
      button.append(icon,document.createTextNode('Play'))
      const scene=document.createElement('div')
      scene.className='rd-glass-button-scene'
      const grid=document.createElement('div')
      grid.className='rd-glass-button-grid'
      grid.setAttribute('aria-hidden','true')
      for(let i=0;i<91;i++) {
        const cell=document.createElement('span')
        const distance=Math.hypot((i%13-6)/6.5,(Math.floor(i/13)-3)/3.5)
        cell.style.opacity=String(Math.min(1,Math.max(0,(1-distance)/0.45)))
        grid.append(cell)
      }
      const result=document.createElement('output')
      result.setAttribute('aria-live','polite')
      let presses=0
      button.addEventListener('click',()=>{result.value=`Pressed ${++presses}`})
      scene.append(grid,button,result)
      style.textContent = liquidGlassCSS + themeCSS
      const url=new URL(location.href)
      const disabled=url.searchParams.has('glassDisabled')
      const veto=url.searchParams.has('glassVeto')
      const deferred=url.searchParams.has('glassDeferred')
      let sliderValue=50
      const request=(value:number)=>{
        frame.dataset.sliderRequests=JSON.stringify([...JSON.parse(frame.dataset.sliderRequests??'[]'),value])
        if (veto) return
        if(deferred) {
          window.setTimeout(()=>{sliderValue=value;renderSlider()},150)
          return
        }
        sliderValue=value
        renderSlider()
      }
      const slider=nativeStory('Slider',framework,{wide:true,args:{label:'Volume',value:50,step:1,disabled,name:'volume',onValueChange:request}})
      const renderSlider=()=>slider.render({label:'Volume',value:sliderValue,step:1,disabled,name:'volume',onValueChange:request})
      const sliderHost=renderSlider()
      sliderRequests.set(sliderHost,request)
      const sliderForm=document.createElement('form')
      sliderForm.append(sliderHost)
      frame.append(title, scene,
        nativeStory('Switch', framework, { args: { label: 'Notifications', description: 'Banners and sounds', defaultChecked: true } }).render(),
        nativeStory('Checkbox', framework, { args: { label: 'Remember this device', defaultChecked: true } }).render(),
        nativeStory('Checkbox', framework, { args: { label: 'Circle', defaultChecked: false } }).render(),
        sliderForm,
      )
      root.append(style, frame)
      return root
    },
  }
}

class OriginalToggles extends HTMLElement {
  #observer?: MutationObserver
  #button?: Awaited<ReturnType<typeof mountOriginalGlassButton>>
  #generation=0
  #mounts = new Map<HTMLElement, ReturnType<typeof mountOriginalGlassToggle>>()

  connectedCallback() {
    const generation=++this.#generation
    const button=this.querySelector<HTMLButtonElement>('button.rd-original-glass-button')
    const scene=this.querySelector<HTMLElement>('.rd-glass-button-scene')
    if(button&&scene) void mountOriginalGlassButton(button,scene,{tint:0}).then(mount=>{
      if(this.isConnected&&generation===this.#generation) this.#button=mount
      else mount.destroy()
    })
    const scan = () => {
      for (const [control, mount] of this.#mounts) {
        if (!this.contains(control)) {
          mount.destroy()
          this.#mounts.delete(control)
        }
      }
      for (const track of this.querySelectorAll<HTMLElement>('[data-scope=slider][data-part=control]')) {
        if (this.#mounts.has(track)) continue
        const thumb = track.querySelector<HTMLElement>('[role=slider]')
        const sliderHost=track.closest<HTMLElement>('[data-ready-story]')
        const request=sliderHost&&sliderRequests.get(sliderHost)
        if (thumb) this.#mounts.set(track,mountOriginalGlassSlider(track,thumb,'md',request?{step:1,onValueRequest:request}:undefined))
      }
      for (const kind of ['switch', 'checkbox'] as const) {
        for (const control of this.querySelectorAll<HTMLElement>(`[data-scope=${kind}][data-part=control]`)) {
          if (this.#mounts.has(control)) continue
          const input = control.closest('[data-part=root]')?.querySelector<HTMLInputElement>('input[type=checkbox]')
          if (!input) continue
          const shape = kind === 'checkbox' && control.closest('[data-part=root]')?.textContent?.includes('Circle') ? 'circle' : 'rounded'
          this.#mounts.set(control, mountOriginalGlassToggle(control, input, { kind, shape }))
        }
      }
    }
    this.#observer = new MutationObserver(scan)
    this.#observer.observe(this, { childList: true, subtree: true })
    scan()
  }

  disconnectedCallback() {
    this.#generation++
    this.#button?.destroy()
    this.#button=undefined
    this.#observer?.disconnect()
    for (const mount of this.#mounts.values()) mount.destroy()
    this.#mounts.clear()
  }
}

const tag = 'destyler-liquid-glass-original'
if (!customElements.get(tag)) customElements.define(tag, OriginalToggles)
export default { title: 'Plugins/Liquid Glass Original Controls', parameters: { layout: 'centered' } }
export const React = demo('React')
export const Vue = demo('Vue')
export const Svelte = demo('Svelte')
export const Solid = demo('Solid')
