import type { Demo, DemoArgs, Mount, MountedDemo } from './demo-types'
import { getImplementationUrl, getInstallUrl, getUsageSource } from './usage-source'

export const frameworks = ['React', 'Vue', 'Solid', 'Svelte'] as const
export type Framework = (typeof frameworks)[number]
// Vite keeps one fresh module per native adapter; each adapter has its own
// TypeScript project so React JSX and Solid JSX are not mixed by the checker.
const loaders = import.meta.glob<{ mountDemo: Mount }>('./frameworks/{react,vue,solid,svelte}.{ts,tsx}')
const adapterFiles: Record<Framework, string> = {
  React: './frameworks/react.tsx',
  Vue: './frameworks/vue.ts',
  Solid: './frameworks/solid.tsx',
  Svelte: './frameworks/svelte.ts',
}

function equivalent(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  // Storybook may reconstruct serializable args when a different control
  // changes. Keep equal option arrays/records stable for native components.
  if (Array.isArray(a) && Array.isArray(b))
    return a.length === b.length && a.every((value, index) => equivalent(value, b[index]))
  if (a && b && typeof a === 'object' && typeof b === 'object' &&
      Object.getPrototypeOf(a) === Object.prototype && Object.getPrototypeOf(b) === Object.prototype) {
    const left = a as DemoArgs
    const right = b as DemoArgs
    return Object.keys(left).length === Object.keys(right).length &&
      Object.keys(left).every(key => Object.hasOwn(right, key) && equivalent(left[key], right[key]))
  }
  return false
}

class ReadyStory extends HTMLElement {
  #activation = 0
  #mount?: MountedDemo
  #args: DemoArgs = {}
  #numberInputRequest?: (value: string) => void
  definition?: { name: string; framework: Framework; demo: Demo; initialOnly: readonly string[] }

  setArgs(args: DemoArgs) {
    const previous = this.#args
    if (equivalent(previous, args)) return
    const next = Object.fromEntries(Object.entries(args).map(([key, value]) =>
      [key, equivalent(value, previous[key]) ? previous[key] : value]))
    this.#args = next
    if (!this.isConnected) return
    if (this.definition?.initialOnly.some(key => !equivalent(previous[key], next[key]))) {
      this.disconnectedCallback()
      this.connectedCallback()
      return
    }
    this.#mount?.update(this.#numberInputRequest ? { ...next, onValueChange: this.#numberInputRequest } : next)
  }

  connectedCallback() {
    if (!this.definition) return
    const { name, framework, demo } = this.definition
    const activation = ++this.#activation
    const target = document.createElement('div')
    if (demo.frame?.width !== undefined) { target.style.width = `${demo.frame.width}px`; target.style.maxWidth = '100%' }
    if (demo.frame?.height !== undefined) target.style.height = `${demo.frame.height}px`
    this.dataset.readyStory = name
    this.dataset.framework = framework.toLowerCase()
    if (demo.wide) this.dataset.wide = ''
    this.dataset.status = 'loading'
    target.setAttribute('role', 'status')
    target.textContent = `Loading ${framework} ${name}…`
    this.replaceChildren(target)
    void Promise.resolve().then(() => {
      const load = loaders[adapterFiles[framework]]
      if (!load) throw new Error(`Ready Storybook: missing ${framework} adapter`)
      return load()
    }).then(({ mountDemo }) => {
      if (!this.isConnected || activation !== this.#activation) return
      target.removeAttribute('role')
      target.textContent = ''
      // Consumer-owned veto fixture: observe the actual framework callback,
      // never infer a request from the controlled input's (unchanged) DOM value.
      if (demo.numberInputVeto) {
        const output = document.createElement('output')
        output.setAttribute('aria-label', 'NumberInput requests')
        output.dataset.numberInputRequests = '[]'
        output.value = 'Requests: 0'
        const requests: { value: string; timestamp: number }[] = []
        this.#numberInputRequest = value => {
          requests.push({ value, timestamp: performance.now() })
          output.dataset.numberInputRequests = JSON.stringify(requests)
          output.value = `Requests: ${requests.length}; last: ${value}`
        }
        this.append(output)
      }
      this.#mount = mountDemo(target, name, { ...demo, args: this.#numberInputRequest ? { ...this.#args, onValueChange: this.#numberInputRequest } : this.#args })
      this.dataset.status = 'ready'
    }).catch((error: unknown) => {
      if (!this.isConnected || activation !== this.#activation) return
      this.dataset.status = 'error'
      target.setAttribute('role', 'alert')
      target.textContent = `Could not mount ${framework} ${name}.`
      console.error(error)
    })
  }

  disconnectedCallback() {
    // An old native import must not mount after a user switches stories.
    ++this.#activation
    const dispose = this.#mount
    this.#mount = undefined
    this.#numberInputRequest = undefined
    if (dispose) void dispose()
  }
}

const tag = 'destyler-ready-story'
if (!customElements.get(tag)) customElements.define(tag, ReadyStory)

// Docs intentionally uses isolated iframes for native runtimes. Storybook's
// default 100px iframe clips taller controls and hides open overlays. Reserve
// enough space for the actual content and its expanded interaction state.
const docsHeight: Record<string, number> = {
  AspectRatio: 280, AvatarGroup: 180, Calendar: 800, Carousel: 360, Collapse: 420,
  Collapsible: 220, Autocomplete: 360, Combobox: 360, Dialog: 420, Dynamic: 240,
  Edit: 200, Fieldset: 220, FileUpload: 280, FloatingPanel: 440,
  HoverCard: 300, Menu: 300, NavigationMenu: 320, Popover: 380,
  QRCode: 300, RadioGroup: 220, Select: 340, Signature: 360,
  Splitter: 230, Steps: 340, Toast: 280, Tooltip: 200, Tour: 420,
  Tree: 290,
}

export type StoryControl = {
  control?: false | string | { type: string; min?: number; max?: number; step?: number }
  options?: readonly unknown[]
  description?: string
  table?: Record<string, unknown>
}

export type NativeStoryOptions = {
  args?: DemoArgs
  argTypes?: Record<string, StoryControl>
  initialOnly?: readonly string[]
  description?: string
}

export function nativeStory(name: string, framework: Framework, demo: Demo, options: NativeStoryOptions = {}) {
  const args: DemoArgs = { ...demo.args, ...options.args }
  const initialDemo = { ...demo, args }
  // Auto-detected object/text controls can expose implementation-only or
  // mount-time props. Only explicitly described public controls are editable.
  const argTypes = Object.fromEntries([...new Set([...Object.keys(args), ...Object.keys(options.argTypes ?? {})])].map(key => {
    const provided = options.argTypes?.[key]
    return [key, {
      control: false,
      ...provided,
      ...(provided?.options ? { options: [...provided.options] } : {}),
      ...(options.initialOnly?.includes(key) ? {
        description: [provided?.description, 'Initial-only: changing this control restarts the example.'].filter(Boolean).join(' '),
      } : {}),
    }]
  }))
  // The HTML renderer reuses the same node on a toolbar update, preserving
  // native state. Changing stories disconnects it; returning mounts afresh.
  let host: ReadyStory | undefined
  return {
    args,
    argTypes,
    parameters: {
      docs: {
        story: { height: `${docsHeight[name] ?? 180}px` },
        source: {
          code: getUsageSource(name, framework, initialDemo),
          type: 'code' as const,
          language: framework === 'React' || framework === 'Solid' ? 'tsx' : 'html',
        },
        description: {
          story: `${options.description ? options.description + '\n\n' : ''}[View implementation on GitHub](${getImplementationUrl(name, framework)}). [Public Props](${getImplementationUrl(name, framework).replace(/[^/]+$/, 'types.ts')}). Code is the reproducible example at its initial settings. [Install Ready](${getInstallUrl()}). [Configure the design preset](https://github.com/destyler/designs/tree/main/packages/system#configuration-and-integration) and import \`virtual:destyler.css\`. Choose Shadcn, Element Plus, or Liquid Glass from the Design preset toolbar; only one preset is active at a time. The native UnoCSS and Tailwind examples remain independent.`,
        },
      },
    },
    render: (current: DemoArgs = args) => {
      if (!host) {
        host = document.createElement(tag) as ReadyStory
        host.definition = { name, framework, demo: initialDemo, initialOnly: options.initialOnly ?? [] }
      }
      host.setArgs(name === 'Autocomplete' ? { ...current, getSuggestions: args.getSuggestions } : current)
      return host
    },
  }
}
