import { writeFile } from 'node:fs/promises'
import { createSystem } from '../packages/system/dist/index.js'
import { presetDefault } from '../packages/preset-default/dist/index.js'
const system=createSystem({presets:[presetDefault()]})
const dir=new URL('../packages/preset-default/dist/',import.meta.url)
await writeFile(new URL('styles.css',dir),system.generateCSS())
await writeFile(new URL('generated.d.ts',dir),system.generateTypes())
