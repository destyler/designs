import type { Preview } from '@storybook/html-vite'
import { addons } from 'storybook/preview-api'
import { UPDATE_GLOBALS } from 'storybook/internal/core-events'
import '@fontsource-variable/geist'
import presetStyles from 'virtual:storybook-preset-styles'
import '../canvas.css'

type ReadyGlobals = { readyPreset?: unknown; readyTheme?: unknown }

function urlGlobals(source: Window): ReadyGlobals {
  const entries = new URL(source.location.href).searchParams.get('globals')?.split(';') ?? []
  return Object.fromEntries(entries.map(value => value.split(':', 2)))
}

const designPresets = ['shadcn', 'element-plus', 'liquid-glass'] as const

function isDesignPreset(value: unknown): value is (typeof designPresets)[number] {
  return designPresets.some(preset => preset === value)
}

function normalizeGlobals(globals: ReadyGlobals) {
  return {
    readyPreset: isDesignPreset(globals.readyPreset) ? globals.readyPreset : 'shadcn' as const,
    readyTheme: globals.readyTheme === 'dark' ? 'dark' as const : 'default' as const,
  }
}

function applyPreset(globals: ReadyGlobals) {
  const { readyPreset: preset, readyTheme: theme } = normalizeGlobals(globals)
  let stylesheet = document.querySelector<HTMLStyleElement>('#destyler-storybook-preset')
  if (!stylesheet) {
    stylesheet = document.createElement('style')
    stylesheet.id = 'destyler-storybook-preset'
    document.head.appendChild(stylesheet)
  }
  if (stylesheet.dataset.preset !== preset) {
    stylesheet.textContent = presetStyles[preset]
    stylesheet.dataset.preset = preset
  }
  document.documentElement.dataset.rdPreset = preset
  document.documentElement.dataset.rdTheme = theme
}

// Storybook's non-inline Docs blocks load an independent iframe URL without
// globals. A nested example must use the containing Docs preview's current
// globals, rather than the independent child's initialGlobals. Share only
// these two display settings through the same-origin parent, no component state.
function containingDocs(): Window | undefined {
  if (window.parent === window) return
  try {
    const parent = window.parent
    if (parent.location.origin === window.location.origin &&
      new URL(parent.location.href).searchParams.get('viewMode') === 'docs') return parent
  } catch { /* Standalone/cross-origin embedding uses normal Storybook globals. */ }
}
const docsParent = containingDocs()
let docsGlobals = normalizeGlobals(urlGlobals(window))
function publishDocsGlobals(next: ReadyGlobals) {
  docsGlobals = normalizeGlobals({ ...docsGlobals, ...next })
  document.documentElement.dataset.rdDocsPreset = docsGlobals.readyPreset
  document.documentElement.dataset.rdDocsTheme = docsGlobals.readyTheme
}
function inheritedGlobals(parent: Window): ReadyGlobals {
  const { rdDocsPreset, rdDocsTheme } = parent.document.documentElement.dataset
  return { ...urlGlobals(parent), ...(rdDocsPreset ? { readyPreset: rdDocsPreset } : {}),
    ...(rdDocsTheme ? { readyTheme: rdDocsTheme } : {}) }
}

if (docsParent) {
  // Update any existing child stylesheet in place. If the native Docs
  // renderer remounts its example, it reads the same inherited globals.
  const observer = new MutationObserver(() => applyPreset(inheritedGlobals(docsParent)))
  observer.observe(docsParent.document.documentElement, {
    attributes: true, attributeFilter: ['data-rd-docs-preset', 'data-rd-docs-theme'],
  })
  window.addEventListener('pagehide', () => observer.disconnect(), { once: true })
} else {
  publishDocsGlobals(docsGlobals)
  // UPDATE_GLOBALS is the manager-to-preview event; child canvases emit
  // GLOBALS_UPDATED for their own defaults, which must never overwrite Docs.
  addons.getChannel().on(UPDATE_GLOBALS, ({ globals }: { globals: ReadyGlobals }) =>
    publishDocsGlobals(globals))
}

const preview: Preview = {
  globalTypes: {
    readyPreset: {
      description: 'Design preset',
      toolbar: {
        title: 'Design preset',
        icon: 'paintbrush',
        dynamicTitle: true,
        items: [
          { value: 'shadcn', title: 'Shadcn' },
          { value: 'element-plus', title: 'Element Plus' },
          { value: 'liquid-glass', title: 'Liquid Glass' },
        ],
      },
    },
    readyTheme: {
      description: 'Color mode',
      toolbar: {
        title: 'Color mode',
        icon: 'paintbrush',
        dynamicTitle: true,
        items: [
          { value: 'default', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
      },
    },
  },
  initialGlobals: { readyTheme: 'default', readyPreset: 'shadcn' },
  decorators: [
    (story, context) => {
      if (!docsParent) publishDocsGlobals(context.globals)
      applyPreset(docsParent ? inheritedGlobals(docsParent) : context.globals)
      return story()
    },
  ],
  parameters: {
    layout: 'centered',
    docs: {
      codePanel: true,
      // Each Docs example gets its own iframe: native adapters and portaled
      // components must not share a document with other framework examples.
      story: { inline: false },
    },
  },
}

export default preview
