import type { Plugin } from 'vite'
import { createSystem, type Config, type GenerateOptions } from './index.js'
/** Explicit component selection for now. No source scanning or runtime injection. */
export function destyler(config: Config, options?: GenerateOptions): Plugin {
  const id='virtual:destyler.css'
  const resolved='\0'+id
  return {
    name:'destyler:system',
    resolveId(source){if(source===id)return resolved},
    load(source){if(source===resolved)return createSystem(config).generateCSS(options)},
  }
}
