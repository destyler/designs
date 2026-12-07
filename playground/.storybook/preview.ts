import type { Preview } from '@storybook/html-vite'
import '@fontsource-variable/geist'
import presetStyles from 'virtual:storybook-preset-styles'
import '../canvas.css'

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
      // Theme the actual Canvas document, so components portaled to body
      // inherit the same tokens as components mounted in the host.
      const preset = context.globals.readyPreset === 'element-plus' ? 'element-plus' : 'shadcn'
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
      const theme = context.globals.readyTheme
      document.documentElement.dataset.rdTheme = theme === 'dark' ? 'dark' : 'default'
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
