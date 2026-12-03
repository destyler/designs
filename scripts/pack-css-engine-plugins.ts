import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import {
  mkdirSync,
  mkdtempSync,
  writeFileSync,
  rmSync,
  readFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"
import { pluginPackages } from "./plugin-packages.ts"

const output = resolve("artifacts/css-engine-packages")
mkdirSync(output, { recursive: true })
const archives = new Map<string, string>()
for (const path of ["system", "presets/shadcn", ...pluginPackages()]) {
  const [info] = JSON.parse(
    execFileSync(
      "npm",
      ["pack", "--offline", "--json", "--pack-destination", output],
      { cwd: resolve("packages", path), encoding: "utf8" },
    ),
  )
  assert.ok(
    !info.files.some((entry: { path: string }) => entry.path.endsWith(".css")),
  )
  archives.set(info.name, join(output, info.filename))
}
const manifest = JSON.parse(readFileSync("package.json", "utf8"))
for (const [name, engine] of [
  ["unocss", "unocss"],
  ["tailwind", "tailwindcss"],
]) {
  const dir = mkdtempSync(join(tmpdir(), "destyler-" + name + "-consumer-"))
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
        archives.get("@destyler-ui/system")!,
        archives.get("@destyler-ui/preset-shadcn")!,
        archives.get("@destyler-ui/" + name)!,
        engine + "@" + manifest.devDependencies[engine],
      ],
      { cwd: dir, stdio: "inherit" },
    )
    writeFileSync(
      join(dir, "config.ts"),
      `
import {defineConfig} from '@destyler-ui/system'
import presetShadcn from '@destyler-ui/preset-shadcn'
import bridge, { ${name === "unocss" ? "unocssStyles" : "tailwindStyles"} } from '@destyler-ui/${name}'
const config=defineConfig({presets:[presetShadcn()],theme:{tokens:{radii:{brand:'19px'}}}})
export const stylePlugin=${name === "unocss" ? "unocssStyles()" : "tailwindStyles('./app.css')"}
export default bridge(config)
`,
    )
    execFileSync(
      process.execPath,
      [
        resolve("node_modules/typescript/bin/tsc"),
        "--noEmit",
        "--strict",
        "--skipLibCheck",
        "--module",
        "NodeNext",
        "--moduleResolution",
        "NodeNext",
        "config.ts",
      ],
      { cwd: dir, stdio: "inherit" },
    )
    const runtime =
      name === "unocss"
        ? `import { createGenerator, presetWind3 } from 'unocss'
const generator=await createGenerator({presets:[presetWind3(),bridge(config)]})
const {css}=await generator.generate('rounded-brand')
assert.match(css,/--rd-system-radii--brand/)
const system=createSystem({...config,plugins:[unocssStyles({presets:[presetWind3(),bridge(config)],shortcuts:{'local-trigger':'rounded-brand'}})],components:{select:{trigger:'local-trigger'}}})
assert.match(await system.generateCSSAsync({components:['select']}),/@layer overrides\\{[\\s\\S]*border-radius:var\\(--rd-system-radii--brand\\)/)`
        : `import { compile } from 'tailwindcss'
const compiler=await compile('@plugin "./bridge"; @tailwind utilities;',{loadModule:async()=>({module:bridge(config),base:process.cwd()})})
const css=compiler.build(['rounded-brand'])
assert.match(css,/--rd-system-radii--brand/)
writeFileSync('app.css','@import "tailwindcss"; @theme { --color-brand: #123456; } @utility local-trigger { border-radius: 19px; }')
const system=createSystem({...config,plugins:[tailwindStyles('./app.css')],components:{select:{trigger:'local-trigger hover:bg-brand'}}})
const component=await system.generateCSSAsync({components:['select']},{root:process.cwd(),addWatchFile:()=>{}})
assert.match(component,/@layer overrides\\{[\\s\\S]*border-radius:\\s*19px/)
assert.match(component,/:hover/)
await assert.rejects(()=>createSystem({...config,plugins:[tailwindStyles('./app.css')],components:{select:{trigger:'not-a-tailwind-candidate'}}}).generateCSSAsync(),/unknown utility/i)`
    writeFileSync(
      join(dir, "runtime.mjs"),
      `
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import presetShadcn from '@destyler-ui/preset-shadcn'
import {createSystem} from '@destyler-ui/system'
import bridge, { ${name === "unocss" ? "unocssStyles" : "tailwindStyles"} } from '@destyler-ui/${name}'
const config={presets:[presetShadcn()],theme:{tokens:{radii:{brand:'19px'}}}}
assert.match(createSystem(config).generateCSS(),/--rd-system-radii--brand:19px/)
${runtime}
`,
    )
    execFileSync(process.execPath, ["runtime.mjs"], {
      cwd: dir,
      stdio: "inherit",
    })
    console.log(
      "Independent installed " +
        name +
        " plugin: native compiler and TypeScript passed",
    )
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
