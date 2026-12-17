import { execFileSync } from "node:child_process"
import {
  mkdirSync,
  mkdtempSync,
  writeFileSync,
  readFileSync,
  rmSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { presetPackages } from "./preset-packages.ts"
const output = resolve("artifacts/system-packages")
mkdirSync(output, { recursive: true })
const packages = ["system", ...presetPackages()]
const results = packages.map((name) => {
  const info = JSON.parse(
    execFileSync(
      "npm",
      ["pack", "--offline", "--json", "--pack-destination", output],
      { cwd: resolve("packages", name), encoding: "utf8" },
    ),
  )[0]
  if (info.files.some((file: { path: string }) => file.path.endsWith(".css")))
    throw Error("System and presets must not ship static CSS: " + name)
  return {
    name: info.name,
    archive: join(output, info.filename),
    integrity: info.integrity,
  }
})
const archives = results.map((result) => result.archive)
writeFileSync(join(output, "results.json"), JSON.stringify(results, null, 2))
const dir = mkdtempSync(join(tmpdir(), "destyler-system-consumer-"))
try {
  writeFileSync(
    join(dir, "package.json"),
    JSON.stringify({ private: true, type: "module" }),
  )
  execFileSync(
    "npm",
    [
      "install",
      "--prefer-offline",
      "--ignore-scripts",
      "--no-audit",
      "--no-fund",
      "--omit=optional",
      ...archives,
    ],
    { cwd: dir, stdio: "inherit" },
  )
  writeFileSync(
    join(dir, "test.mjs"),
    `
 import assert from 'node:assert/strict'
  import { createSystem } from '@destyler-ui/system'
 import { destyler } from '@destyler-ui/system/vite'
 import { presetShadcn } from '@destyler-ui/preset-shadcn'
 import presetElementPlus from '@destyler-ui/preset-element-plus'
 import presetLiquidGlass from '@destyler-ui/preset-liquid-glass'
 const glassConfig={presets:[presetLiquidGlass()]}
 const glassCss=createSystem(glassConfig).generateCSS()
 const glassPlugin=destyler(glassConfig)
 assert.match(glassCss,/--rd-system-colors--glassSheen:/)
 assert.equal(await glassPlugin.load(glassPlugin.resolveId('virtual:destyler.css')),glassCss)
 assert.throws(()=>import.meta.resolve('@destyler-ui/preset-liquid-glass/styles.css'),{code:'ERR_PACKAGE_PATH_NOT_EXPORTED'})
 const elementConfig={presets:[presetElementPlus()]}
 const elementCss=createSystem(elementConfig).generateCSS()
 assert.match(elementCss,/--rd-system-colors--primary:#409eff/)
 const elementPlugin=destyler(elementConfig)
 assert.equal(await elementPlugin.load(elementPlugin.resolveId('virtual:destyler.css')),elementCss)
 assert.throws(()=>import.meta.resolve('@destyler-ui/preset-element-plus/styles.css'),{code:'ERR_PACKAGE_PATH_NOT_EXPORTED'})
 // A previously valid full anatomy must inherit the current visual preset.
 for (const preset of [presetShadcn(),presetElementPlus()]) {
   const oldSlots=['root','track','range','label']
   const base={track:{outline:'2px solid red'}}
   const components={progress:{valueText:{opacity:'0.75'}}}
   const migration={presets:[preset],theme:{slotRecipes:{progress:{slots:oldSlots,base}}},components}
   const partial={presets:[preset],theme:{slotRecipes:{progress:{base}}},components}
   const system=createSystem(migration)
   const generated=system.generateCSS()
   assert.equal(generated,createSystem(partial).generateCSS())
   assert.match(generated,/outline:2px solid red;/)
   assert.match(generated,/opacity:0.75;/)
   assert.ok(system.getAutocomplete().recipes.progress.slots.includes('valueText'))
   const integration=destyler(migration)
   assert.equal(await integration.load(integration.resolveId('virtual:destyler.css')),generated)
   for (const invalid of [['root','track'],['root','track','label','typo'],['root','track','label','root'],[]]) {
     assert.throws(()=>createSystem({presets:[preset],theme:{slotRecipes:{progress:{slots:invalid}}}}))
   }
 }
 const config={presets:[presetShadcn()],theme:{tokens:{colors:{brand:{500:"#abcd12"}}}}}
 const css=createSystem(config).generateCSS()
 assert.throws(()=>import.meta.resolve('@destyler-ui/preset-shadcn/styles.css'),{code:'ERR_PACKAGE_PATH_NOT_EXPORTED'})
 const plugin=destyler(config)
 assert.equal(plugin.resolveId('destyler.css'),undefined)
 assert.equal(await plugin.load(plugin.resolveId('virtual:destyler.css')),css)
 const webpack=await import('@destyler-ui/system/webpack')
 const rspack=await import('@destyler-ui/system/rspack')
 assert.equal(typeof webpack.default(config).apply,'function')
 assert.equal(typeof rspack.default(config).apply,'function')
 `,
  )
  execFileSync(process.execPath, ["test.mjs"], { cwd: dir, stdio: "inherit" })
  writeFileSync(
    join(dir, "types.ts"),
    `
 /// <reference types="@destyler-ui/system/client" />
 import 'virtual:destyler.css'
 import { defineSlotRecipe, type RecipeVariantProps } from '@destyler-ui/system'
 import type { TokenKey, RecipeVariants } from '@destyler-ui/preset-shadcn/generated'
 import type { TokenKey as ElementTokenKey, RecipeVariants as ElementRecipeVariants } from '@destyler-ui/preset-element-plus/generated'
 const elementToken:ElementTokenKey='colors.primary'
 const elementSelect:ElementRecipeVariants['select']={size:'lg',variant:'filled'}
 import type { TokenReference, RecipeStyle, TypedSystem } from './.destyler/types.js'
 import { createSystem } from '@destyler-ui/system'
 const typed:TypedSystem=createSystem({})
 const custom=typed.token('colors.brand.500')
 const ref:TokenReference='{colors.brand.500}'
 const style:RecipeStyle<'select'>={trigger:{bg:'brand.500'}}
 const progressStyle:RecipeStyle<'progress'>={valueText:{opacity:'0.75'}}
 // @ts-expect-error invalid token
 typed.token('colors.nonexistent')
 const recipe=defineSlotRecipe({slots:['root'],variants:{size:{sm:{root:{height:'10px'}},lg:{root:{height:'30px'}}}}})
 const valid:RecipeVariantProps<typeof recipe>={size:'sm'}
 // @ts-expect-error unknown size
 const invalid:RecipeVariantProps<typeof recipe>={size:'xl'}
 const token:TokenKey='sizes.control.md'
 // @ts-expect-error unknown token
 const badToken:TokenKey='foo.bar'
 const select:RecipeVariants['select']={size:'lg',variant:'filled'}
 const checkbox:RecipeVariants['checkbox']={variant:'outline'}
 const dialog:RecipeVariants['dialog']={size:'sm'}
 const slider:RecipeVariants['slider']={size:'lg',orientation:'vertical'}
 const radio:RecipeVariants['radio-group']={size:'sm',orientation:'horizontal'}
 // @ts-expect-error invalid orientation
 const badSlider:RecipeVariants['slider']={orientation:'diagonal'}
 // @ts-expect-error number input has no variant axis
 const badNumber:RecipeVariants['number-input']={variant:'outline'}
 // @ts-expect-error select variant must belong to select
 const badAppearance:RecipeVariants['select']={variant:'solid'}
 // @ts-expect-error dialog has only size
 const badDialog:RecipeVariants['dialog']={variant:'filled'}
 // @ts-expect-error unknown adapter variant
 const badSelect:RecipeVariants['select']={size:'xl'}
 `,
  )
  execFileSync(
    process.execPath,
    [
      resolve("node_modules/typescript/bin/tsc"),
      "--noEmit",
      "--strict",
      "--noUncheckedSideEffectImports",
      "--skipLibCheck",
      "--module",
      "NodeNext",
      "--moduleResolution",
      "NodeNext",
      "types.ts",
    ],
    { cwd: dir, stdio: "inherit" },
  )
  console.log(
    "Independent install: local System and preset npm archives, no prebuilt CSS export, virtual CSS and generated types passed",
  )
} finally {
  rmSync(dir, { recursive: true, force: true })
}
console.log(archives.join("\n"))
