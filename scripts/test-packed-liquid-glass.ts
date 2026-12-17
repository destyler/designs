/** Verify the npm payload through a clean Node and Vite consumer. */
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join, resolve } from "node:path"

const scratch = mkdtempSync(join(tmpdir(), "destyler-packed-liquid-glass-"))
const archives = join(scratch, "archives")
const consumer = join(scratch, "consumer")
const compiler = resolve("node_modules/typescript/bin/tsc")
mkdirSync(archives)
mkdirSync(consumer)

type Packed = { name: string; filename: string; files: { path: string }[] }
try {
  const packed = ["system", "presets/shadcn", "plugins/liquid-glass"].map(
    (path) => {
      const [info] = JSON.parse(
        execFileSync(
          "npm",
          [
            "pack",
            "--offline",
            "--ignore-scripts",
            "--json",
            "--pack-destination",
            archives,
          ],
          { cwd: resolve("packages", path), encoding: "utf8" },
        ),
      ) as [Packed]
      return info
    },
  )
  const glass = packed.find(({ name }) => name === "@destyler-ui/liquid-glass")
  assert.ok(glass)
  const delivered = glass.files.map(({ path }) => path)
  for (const file of [
    "dist/index.js",
    "dist/index.d.ts",
    "README.md",
    "LICENSE.upstream-liquid-glass",
    "LICENSE.upstream-glisse",
  ]) {
    assert.ok(
      delivered.includes(file),
      `Missing from Liquid Glass package: ${file}`,
    )
  }
  assert.ok(delivered.every((file) => !file.endsWith(".css")))

  const { devDependencies } = JSON.parse(readFileSync("package.json", "utf8"))
  writeFileSync(
    join(consumer, "package.json"),
    JSON.stringify({ private: true, type: "module" }),
  )
  const install = (...packages: string[]) =>
    execFileSync(
      "npm",
      [
        "install",
        "--prefer-offline",
        "--ignore-scripts",
        "--no-audit",
        "--no-fund",
        ...packages,
      ],
      { cwd: consumer, stdio: "inherit" },
    )
  install(...packed.map(({ filename }) => join(archives, filename)))
  writeFileSync(
    join(consumer, "destyler.config.ts"),
    `
import LiquidGlass from '@destyler-ui/liquid-glass'
import shadcn from '@destyler-ui/preset-shadcn'
import { defineConfig } from '@destyler-ui/system'
export default defineConfig({ presets: [shadcn()], plugins: [LiquidGlass()] })
`,
  )
  writeFileSync(
    join(consumer, "vite.config.ts"),
    `
import destyler from '@destyler-ui/system/vite'
import { defineConfig } from 'vite'
export default defineConfig({ plugins: [destyler()] })
`,
  )
  writeFileSync(
    join(consumer, "index.html"),
    '<!doctype html><script type="module" src="/app.ts"></script><button>Glass</button>',
  )
  writeFileSync(
    join(consumer, "app.ts"),
    `
/// <reference types="@destyler-ui/system/client" />
import 'virtual:destyler.css'
import { mountLiquidGlass, type LiquidGlassMount } from '@destyler-ui/liquid-glass'
export function attach(group: HTMLElement, canvas: HTMLCanvasElement): LiquidGlassMount {
  return mountLiquidGlass(group, { backdrop: canvas })
}
`,
  )
  writeFileSync(
    join(consumer, "runtime.mjs"),
    `
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { createSystem } from '@destyler-ui/system'
import { liquidGlassCSS, mountLiquidGlass } from '@destyler-ui/liquid-glass'
import config from './destyler.config.ts'
for (const name of ['vite', 'react', 'unocss', 'tailwindcss'])
  assert.equal(existsSync('node_modules/' + name), false, name + ' must be optional')
assert.equal(typeof globalThis.window, 'undefined')
assert.equal(typeof globalThis.document, 'undefined')
assert.equal(typeof mountLiquidGlass, 'function')
const baseline = createSystem({ ...config, plugins: [] }).generateCSS()
const enhanced = createSystem(config).generateCSS()
assert.doesNotMatch(baseline, /rd-liquid-glass-lens/)
assert.equal(enhanced.replace(liquidGlassCSS, ''), baseline)
assert.match(enhanced, /rd-liquid-glass-lens/)
`,
  )
  execFileSync(process.execPath, ["runtime.mjs"], {
    cwd: consumer,
    stdio: "inherit",
  })
  install(`vite@${devDependencies.vite}`)
  execFileSync(
    process.execPath,
    [
      compiler,
      "--noEmit",
      "--strict",
      "--skipLibCheck",
      "--module",
      "NodeNext",
      "--moduleResolution",
      "NodeNext",
      "destyler.config.ts",
      "vite.config.ts",
      "app.ts",
    ],
    { cwd: consumer, stdio: "inherit" },
  )
  execFileSync(process.execPath, ["node_modules/vite/bin/vite.js", "build"], {
    cwd: consumer,
    stdio: "inherit",
  })
  const output = join(consumer, "dist", "assets")
  const css = readdirSync(output)
    .filter((file) => file.endsWith(".css"))
    .map((file) => readFileSync(join(output, file), "utf8"))
    .join("\n")
  assert.match(css, /rd-liquid-glass-lens/)
  assert.match(css, /pointer-events\s*:\s*none/)
  assert.match(css, /forced-colors\s*:\s*active/)
  console.log(
    "Packed Liquid Glass: independent TypeScript, Node import, and Vite virtual CSS passed",
  )
} finally {
  rmSync(scratch, { recursive: true, force: true })
}
