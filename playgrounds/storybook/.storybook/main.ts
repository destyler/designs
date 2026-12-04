import type { StorybookConfig } from '@storybook/html-vite'
import react from '@vitejs/plugin-react'
import vue from '@vitejs/plugin-vue'
import solid from 'vite-plugin-solid'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { mergeConfig } from 'vite'
import Destyler from '@destyler-ui/system/vite'
import { fileURLToPath } from 'node:url'

const reactSources = /(?:\/packages\/react\/src\/|\/playgrounds\/storybook\/frameworks\/react\.)/
const solidSources = /(?:\/packages\/solid\/src\/|\/playgrounds\/storybook\/frameworks\/solid\.|\/node_modules\/@destyler-kit\/solid\/)/

const config: StorybookConfig = {
  framework: { name: '@storybook/html-vite', options: { builder: { viteConfigPath: fileURLToPath(new URL('./vite.config.ts', import.meta.url)) } } },
  stories: ['../stories/*.stories.ts', '../atomic/*.stories.ts'],
  addons: ['@storybook/addon-docs'],
  staticDirs: [{ from: '../../../artifacts/storybook-style', to: '/styles' }, { from: '../../../artifacts/storybook-atomic', to: '/atomic-engines' }],
  async viteFinal(config) {
    // The HTML renderer houses a native component, rather than making other
    // frameworks pass through React. Keep the JSX compilers mutually exclusive.
    return mergeConfig(config, {
      plugins: [Destyler(undefined, { configFile: fileURLToPath(new URL('../../../destyler.config.ts', import.meta.url)) }), solid({ include: solidSources }), react({ include: reactSources }), vue(), svelte({ configFile: fileURLToPath(new URL('../frameworks/svelte.config.js', import.meta.url)) })],
      resolve: { dedupe: ['solid-js', 'react', 'react-dom', 'vue', 'svelte'] },
      optimizeDeps: { include: ['react', 'react-dom/client', 'vue', 'solid-js', 'solid-js/web', 'svelte'] },
    })
  },
}

export default config
