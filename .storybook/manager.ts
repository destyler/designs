import { addons } from 'storybook/manager-api'
import { create } from 'storybook/theming/create'

// The native Storybook manager (including Code, Controls and Docs) remains
// intact. Use a neutral, typography-led workspace rather than its blue/pink
// default chrome so the catalog matches the component design system.
addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'Destyler / Designs',
    fontBase: 'Geist, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    fontCode: '"Geist Mono", ui-monospace, SFMono-Regular, monospace',
    colorPrimary: '#18181b',
    colorSecondary: '#18181b',
    appBg: '#fafafa',
    appContentBg: '#ffffff',
    appPreviewBg: '#ffffff',
    appBorderColor: '#e4e4e7',
    appBorderRadius: 6,
    textColor: '#18181b',
    textMutedColor: '#71717a',
    barTextColor: '#71717a',
    barSelectedColor: '#18181b',
    barBg: '#ffffff',
    inputBg: '#ffffff',
    inputBorder: '#e4e4e7',
    inputTextColor: '#18181b',
    inputBorderRadius: 6,
  }),
})
