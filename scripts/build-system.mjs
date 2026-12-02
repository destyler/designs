import { execFileSync } from 'node:child_process'
import { rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
const root=new URL('../',import.meta.url)
const tsc=fileURLToPath(new URL('node_modules/typescript/bin/tsc',root))
for(const pkg of ['system','preset-shadcn']){
 const dir=new URL('packages/'+pkg+'/',root)
 await rm(new URL('dist/',dir),{recursive:true,force:true})
 execFileSync(process.execPath,[tsc,'-p',fileURLToPath(new URL('tsconfig.json',dir))],{stdio:'inherit'})
}
const {createSystem}=await import('../packages/system/dist/index.js')
const {presetShadcn}=await import('../packages/preset-shadcn/dist/index.js')
const system=createSystem({presets:[presetShadcn()]})
const dir=new URL('../packages/preset-shadcn/dist/',import.meta.url)
await writeFile(new URL('styles.css',dir),system.generateCSS())
await writeFile(new URL('generated.d.ts',dir),system.generateTypes())
