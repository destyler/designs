// Verify actual separately named local archives; never resolve an old public UI package.
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  writeFile,
  rm,
} from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
const root = fileURLToPath(new URL("../", import.meta.url))
const packages = JSON.parse(
  await readFile(join(root, "artifacts/ui-packages/results.json"), "utf8"),
)
const target = await mkdtemp("/tmp/destyler-ui-consumers-")
console.log("UI consumer evidence:", target)
await writeFile(join(root, "artifacts/ui-consumer-evidence.txt"), target + "\n")
const results = []
const run = (command, args, cwd) =>
  execFileSync(command, args, {
    cwd,
    encoding: "utf8",
    timeout: 180000,
    maxBuffer: 16 * 1024 * 1024,
    env: { ...process.env, NODE_PATH: "" },
  })
for (const pack of packages) {
  const { framework, name, archive, integrity } = pack,
    cwd = join(target, framework)
  await mkdir(cwd)
  run(
    process.execPath,
    [
      join(root, "scripts/create-ready-consumer.ts"),
      framework,
      cwd,
      archive,
      "--ui",
    ],
    root,
  )
  const verifyLock = async () => {
    const lock = JSON.parse(
      await readFile(join(cwd, "package-lock.json"), "utf8"),
    )
    const pkg = lock.packages[`node_modules/${name}`]
    assert.equal(pkg.integrity, integrity)
    assert.match(pkg.resolved, /^file:/)
    assert.deepEqual(
      Object.keys(lock.packages).filter((k) =>
        k.includes("node_modules/@destyler-ui/"),
      ),
      [`node_modules/${name}`],
    )
    const kit = lock.packages[`node_modules/@destyler-kit/${framework}`]
    assert.equal(kit.version, "0.0.9")
    assert.match(kit.resolved, /^https:\/\/registry\.npmjs\.org\//)
    assert.deepEqual(
      Object.keys(lock.packages).filter((k) =>
        k.includes("node_modules/@destyler-kit/"),
      ),
      [`node_modules/@destyler-kit/${framework}`],
    )
    const core = Object.entries(lock.packages).filter(([k]) =>
      k.includes("node_modules/@destyler/"),
    )
    assert.equal(core.length, 69)
    assert.ok(core.every(([, v]) => v.version === "0.3.7"))
    return lock
  }
  const flags = [
    "--ignore-scripts",
    "--engine-strict",
    "--strict-peer-deps",
    "--no-audit",
    "--no-fund",
  ]
  await writeFile(
    join(cwd, "install.log"),
    run("npm", ["install", ...flags], cwd),
  )
  const lock = await verifyLock()
  await writeFile(join(cwd, "frozen.log"), run("npm", ["ci", ...flags], cwd))
  assert.deepEqual(await verifyLock(), lock)
  await writeFile(join(cwd, "types.log"), run("npm", ["run", "check"], cwd))
  await writeFile(join(cwd, "build.log"), run("npm", ["run", "build"], cwd))
  if (framework === "react" || framework === "vue") {
    const code =
      framework === "react"
        ? `import{createElement as h}from'react';import{renderToString}from'react-dom/server';import * as UI from '${name}';import assert from 'node:assert/strict';assert.equal(Object.keys(UI).filter(k=>k!=='createToastController').length,45);assert.match(renderToString(h(UI.Select,{label:'Workspace',options:[{label:'Studio',value:'studio'}],defaultValue:'studio'})),/Studio/);`
        : `import{h,createSSRApp}from'vue';import{renderToString}from'vue/server-renderer';import * as UI from '${name}';import assert from 'node:assert/strict';assert.equal(Object.keys(UI).filter(k=>k!=='createToastController').length,45);assert.match(await renderToString(createSSRApp({render:()=>h(UI.Select,{label:'Workspace',options:[{label:'Studio',value:'studio'}],defaultValue:'studio'})})),/Studio/);`
    await writeFile(join(cwd, "ssr.mjs"), code)
    await writeFile(
      join(cwd, "ssr.log"),
      run(process.execPath, ["ssr.mjs"], cwd),
    )
  } else
    await writeFile(
      join(cwd, "ssr.log"),
      run(
        process.execPath,
        [
          join(root, "scripts/verify-ready-compiler-ssr.ts"),
          cwd,
          framework,
          cwd,
          "--ui",
        ],
        root,
      ),
    )
  results.push({
    framework,
    name,
    integrity,
    install: "pass",
    frozen: "pass",
    types: "pass",
    build: "pass",
    ssr: "pass",
  })
  console.log(JSON.stringify(results.at(-1)))
  await writeFile(
    join(target, "results.json"),
    JSON.stringify(results, null, 2),
  )
}
