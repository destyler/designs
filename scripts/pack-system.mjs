import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
const output=resolve('artifacts/system-packages')
mkdirSync(output,{recursive:true})
const packages=['system','preset-default','preset-compact']
const archives=packages.map(name=>{
 const info=JSON.parse(execFileSync('npm',['pack','--offline','--json','--pack-destination',output],{cwd:resolve('packages',name),encoding:'utf8'}))[0]
 return join(output,info.filename)
})
const dir=mkdtempSync(join(tmpdir(),'destyler-system-consumer-'))
try{
 writeFileSync(join(dir,'package.json'),JSON.stringify({private:true,type:'module'}))
 execFileSync('npm',['install','--offline','--ignore-scripts','--no-audit','--no-fund','--omit=optional',...archives],{cwd:dir,stdio:'inherit'})
 writeFileSync(join(dir,'test.mjs'),`
 import assert from 'node:assert/strict'
 import { readFileSync } from 'node:fs'
 import { createSystem } from '@destyler-ui/system'
 import { destyler } from '@destyler-ui/system/vite'
 import { presetDefault } from '@destyler-ui/preset-default'
 import { presetCompact } from '@destyler-ui/preset-compact'
 const config={presets:[presetDefault()]}
 const css=createSystem(config).generateCSS()
 assert.equal(css,readFileSync(new URL(import.meta.resolve('@destyler-ui/preset-default/styles.css')),'utf8'))
 assert.match(createSystem({presets:[presetDefault(),presetCompact()]}).generateCSS(),/--rd-system-sizes--control--md:36px/)
 const plugin=destyler(config)
 assert.equal(plugin.load(plugin.resolveId('virtual:destyler.css')),css)
 `)
 execFileSync(process.execPath,['test.mjs'],{cwd:dir,stdio:'inherit'})
 writeFileSync(join(dir,'types.ts'),`
 import { defineSlotRecipe, type RecipeVariantProps } from '@destyler-ui/system'
 import type { TokenKey, RecipeVariants } from '@destyler-ui/preset-default/generated'
 const recipe=defineSlotRecipe({slots:['root'],variants:{size:{sm:{root:{height:'10px'}},lg:{root:{height:'30px'}}}}})
 const valid:RecipeVariantProps<typeof recipe>={size:'sm'}
 // @ts-expect-error unknown size
 const invalid:RecipeVariantProps<typeof recipe>={size:'xl'}
 const token:TokenKey='sizes.control.md'
 // @ts-expect-error unknown token
 const badToken:TokenKey='foo.bar'
 const select:RecipeVariants['select']={size:'lg'}
 // @ts-expect-error unknown adapter variant
 const badSelect:RecipeVariants['select']={size:'xl'}
 `)
 execFileSync(process.execPath,[resolve('node_modules/typescript/bin/tsc'),'--noEmit','--strict','--skipLibCheck','--module','NodeNext','--moduleResolution','NodeNext','types.ts'],{cwd:dir,stdio:'inherit'})
 console.log('Independent offline install: three local npm archives, static CSS parity, virtual CSS and compact preset passed')
}finally{rmSync(dir,{recursive:true,force:true})}
console.log(archives.join('\n'))
