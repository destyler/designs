import { writeFile } from 'node:fs/promises'
import { createSystem } from '../packages/system/dist/index.js'
import { presetShadcn } from '../packages/preset-shadcn/dist/index.js'
const system=createSystem({presets:[presetShadcn()]})
const dir=new URL('../packages/preset-shadcn/dist/',import.meta.url)
await writeFile(new URL('styles.css',dir),system.generateCSS())
await writeFile(new URL('generated.d.ts',dir),system.generateTypes())
