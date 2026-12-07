import { mount, unmount } from 'svelte'
import { writable } from 'svelte/store'
import Canvas from './SvelteCanvas.svelte'
import { mountedDemo, type DemoArgs, type Mount } from '../demo-types'

export const mountDemo: Mount = (target, name, demo) => {
  const args = writable<DemoArgs>({ ...demo.args })
  const instance = mount(Canvas, { target, props: { name, demo, args } })
  return mountedDemo(() => unmount(instance), args.set)
}
