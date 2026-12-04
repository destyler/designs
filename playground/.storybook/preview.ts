import type { Preview } from '@storybook/html-vite'
import '@fontsource-variable/geist'
import 'virtual:destyler.css'
import '../canvas.css'

const preview: Preview = {
  globalTypes: {
    readyTheme: {
      description: 'Shadcn color mode',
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
  initialGlobals: { readyTheme: 'default' },
  decorators: [
    (story, context) => {
      // Theme the actual Canvas document, so components portaled to body
      // inherit the same tokens as components mounted in the host.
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
