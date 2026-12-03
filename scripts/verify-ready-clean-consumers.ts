// Opt-in network verification, not part of the offline unit test suite.
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import {
  mkdtemp,
  mkdir,
  readFile,
  writeFile,
  readdir,
  rm,
  cp,
} from "node:fs/promises"
import { join, basename, resolve } from "node:path"
import { createHash } from "node:crypto"
import { fileURLToPath } from "node:url"
const pnpm = process.argv.includes("--pnpm")
const manager = pnpm ? "pnpm" : "npm"
const seedIndex = process.argv.indexOf("--seed-locks")
const seedLocks = seedIndex < 0 ? undefined : process.argv[seedIndex + 1]
if (seedIndex >= 0 && (!pnpm || !seedLocks))
  throw Error(
    "--seed-locks requires --pnpm and a directory of prior consumer locks",
  )
const visualDocs = process.argv.includes("--visual-docs")
const documented = visualDocs || process.argv.includes("--documented")
const root = fileURLToPath(new URL("../", import.meta.url))
const folder = await mkdtemp("/tmp/ready-clean-consumers-")
console.log(`Consumer evidence: ${folder} (${manager})`)
const run = (command, args, cwd) =>
  execFileSync(command, args, {
    cwd,
    encoding: "utf8",
    timeout: 180000,
    maxBuffer: 16 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, NODE_PATH: "" },
  })
const archiveIndex = process.argv.indexOf("--archive")
let packed
if (archiveIndex >= 0) {
  assert.ok(
    process.argv[archiveIndex + 1],
    "--archive requires a local tarball",
  )
  const archive = resolve(process.argv[archiveIndex + 1])
  const filename = basename(archive)
  assert.ok(filename.endsWith(".tgz"))
  await cp(archive, join(folder, filename))
  const integrity =
    "sha512-" +
    createHash("sha512")
      .update(await readFile(archive))
      .digest("base64")
  packed = { filename, integrity }
} else
  [packed] = JSON.parse(
    run(
      "npm",
      [
        "pack",
        "./artifacts/ready-source",
        "--json",
        "--ignore-scripts",
        "--pack-destination",
        folder,
        "--cache",
        "/tmp/ready-clean-npm-cache",
      ],
      root,
    ),
  )
await writeFile(join(folder, "pack.json"), JSON.stringify(packed, null, 2))
const versions = JSON.parse(await readFile(join(root, "package.json"), "utf8"))
const configurations = {
  react: {
    packages: [
      "react",
      "react-dom",
      "@vitejs/plugin-react",
      "@types/react",
      "@types/react-dom",
    ],
    plugin: "import plugin from '@vitejs/plugin-react'",
    pluginCall: "plugin()",
    check: ["typescript/bin/tsc", "--noEmit"],
  },
  vue: {
    packages: ["vue", "@vitejs/plugin-vue", "vue-tsc"],
    plugin: "import plugin from '@vitejs/plugin-vue'",
    pluginCall: "plugin()",
    check: ["vue-tsc/bin/vue-tsc.js", "--noEmit"],
  },
  solid: {
    packages: ["solid-js", "vite-plugin-solid"],
    plugin: "import plugin from 'vite-plugin-solid'",
    pluginCall: "plugin()",
    check: ["typescript/bin/tsc", "--noEmit"],
  },
  svelte: {
    packages: ["svelte", "@sveltejs/vite-plugin-svelte", "svelte-check"],
    plugin: "import {svelte as plugin} from '@sveltejs/vite-plugin-svelte'",
    pluginCall: "plugin()",
    check: ["svelte-check/bin/svelte-check", "--tsconfig", "./tsconfig.json"],
  },
}
const results = []
for (const [framework, config] of Object.entries(configurations)) {
  const cwd = join(folder, framework)
  await mkdir(cwd)
  const dependencies = Object.fromEntries(
    [
      "vite",
      "typescript",
      `@destyler-kit/${framework}`,
      ...config.packages,
    ].map((name) => [
      name,
      versions.dependencies?.[name] ?? versions.devDependencies[name],
    ]),
  )
  for (const [name, version] of Object.entries(dependencies))
    assert.ok(version, `Missing exact version: ${name}`)
  dependencies["@destyler/ready-prototype"] =
    `file:${join(folder, packed.filename)}`
  if (documented)
    run(
      "node",
      [
        join(root, "scripts/create-ready-consumer.ts"),
        framework,
        cwd,
        join(folder, packed.filename),
      ],
      root,
    )
  else
    await writeFile(
      join(cwd, "package.json"),
      JSON.stringify(
        {
          name: `ready-clean-${framework}`,
          private: true,
          type: "module",
          dependencies,
        },
        null,
        2,
      ),
    )
  try {
    const installArgs = pnpm
      ? [
          "install",
          "--ignore-scripts",
          ...(process.argv.includes("--offline") ? ["--offline"] : []),
        ]
      : [
          "install",
          "--no-audit",
          "--no-fund",
          "--cache",
          "/tmp/ready-clean-npm-cache",
          "--fetch-retries=0",
          "--fetch-timeout=30000",
        ]
    if (seedLocks)
      await writeFile(
        join(cwd, "pnpm-lock.yaml"),
        await readFile(join(seedLocks, framework, "pnpm-lock.yaml")),
      )
    await writeFile(
      join(cwd, "install.log"),
      run(
        manager,
        [...installArgs, ...(seedLocks ? ["--no-frozen-lockfile"] : [])],
        cwd,
      ),
    )
    if (pnpm) {
      const lock = await readFile(join(cwd, "pnpm-lock.yaml"), "utf8")
      assert.ok(
        lock.includes(packed.integrity),
        "Lockfile must contain the current tarball integrity",
      )
      await rm(join(cwd, "node_modules"), { recursive: true, force: true })
      // Fresh project, same packed bytes, no repository link or inherited dependencies.
      await writeFile(
        join(cwd, "frozen-install.log"),
        run("pnpm", [...installArgs, "--frozen-lockfile"], cwd),
      )
      assert.equal(await readFile(join(cwd, "pnpm-lock.yaml"), "utf8"), lock)
    }
    if (!documented) {
      for (const file of await readdir(
        join(root, "examples/ready", framework),
      )) {
        if (file === "tsconfig.json") continue
        const source = (
          await readFile(join(root, "examples/ready", framework, file), "utf8")
        )
          .replaceAll(
            `../../../packages/${framework}/src`,
            `@destyler/ready-prototype/${framework}`,
          )
          .replaceAll(
            "virtual:destyler.css",
            "@destyler/ready-prototype/theme.css",
          )
          .replaceAll('data-rd-theme="dark"', 'data-rd-theme="midnight"')
          .replaceAll('id="dark"', 'id="midnight"')
          .replaceAll("'dark'", "'midnight'")
          .replaceAll("../demo.css", "./demo.css")
        await writeFile(join(cwd, file), source)
      }
      await writeFile(
        join(cwd, "demo.css"),
        (await readFile(join(root, "examples/ready/demo.css"), "utf8"))
          .replaceAll("--rd-system-colors--outline", "--rd-border")
          .replaceAll("--rd-system-radii--lg", "--rd-radius")
          .replaceAll("--rd-system-colors--secondary", "--rd-muted"),
      )
      const tsconfig = JSON.parse(
        await readFile(
          join(root, "examples/ready", framework, "tsconfig.json"),
          "utf8",
        ),
      )
      tsconfig.include = ["*.ts", "*.tsx", "*.vue", "*.svelte"]
      tsconfig.exclude = ["node_modules", "dist"]
      await writeFile(
        join(cwd, "tsconfig.json"),
        JSON.stringify(tsconfig, null, 2),
      )
      await writeFile(
        join(cwd, "vite.config.mjs"),
        `${config.plugin};\nexport default {plugins:[${config.pluginCall}],build:{minify:false}}`,
      )
    }
    const resolveScript = `import assert from 'node:assert/strict';for(const name of ${JSON.stringify([`@destyler/ready-prototype/${framework}`, "@destyler/ready-prototype/theme.css", "@destyler/ready-prototype/themes/shadcn.css", ...[`@destyler-kit/${framework}`, ...config.packages.filter((n) => ["react", "react-dom", "vue", "solid-js", "svelte"].includes(n))]])}){const path=import.meta.resolve(name);assert.ok(path.startsWith(new URL('./node_modules/', import.meta.url).href),path);console.log(name,path)}`
    await writeFile(join(cwd, "resolve.mjs"), resolveScript)
    await writeFile(join(cwd, "resolve.log"), run("node", ["resolve.mjs"], cwd))
    const adapters = await readdir(join(cwd, "node_modules/@destyler-kit"))
    assert.deepEqual(
      adapters,
      [framework],
      "Only the selected UI adapter is installed",
    )
    await writeFile(
      join(cwd, "peer-tree.json"),
      run(
        manager,
        pnpm
          ? ["list", "--depth", "Infinity", "--json"]
          : ["ls", "--all", "--json"],
        cwd,
      ),
    )
    await writeFile(
      join(cwd, "build.log"),
      documented
        ? run(manager, ["run", "build"], cwd)
        : run("node", ["node_modules/vite/bin/vite.js", "build"], cwd),
    )
    const assets = join(cwd, "dist/assets")
    const css = (
      await Promise.all(
        (await readdir(assets))
          .filter((name) => name.endsWith(".css"))
          .map((name) => readFile(join(assets, name), "utf8")),
      )
    ).join("\n")
    assert.match(css, /--rd-accent/)
    assert.match(css, /--rd-backdrop/)
    if (documented) {
      assert.match(css, /--rd-accent:\s*#5b21b6/)
      assert.match(css, /--rd-on-accent:\s*#fff/)
      assert.match(css, /--rd-radius:\s*16px/)
    }
    if (documented)
      assert.match(
        await readFile(join(cwd, "dist/index.html"), "utf8"),
        /data-rd-theme="default"/,
      )
    await writeFile(
      join(cwd, "types.log"),
      documented
        ? run(manager, ["run", "check"], cwd)
        : run(
            "node",
            [`node_modules/${config.check[0]}`, ...config.check.slice(1)],
            cwd,
          ),
    )
    if (visualDocs) {
      const { snippet, controlledSelectSnippet, themeSnippets } =
        await import("../examples/ready-docs/content.ts")
      const title = {
        react: "React",
        vue: "Vue",
        solid: "Solid",
        svelte: "Svelte",
      }[framework]
      await writeFile(join(cwd, "custom-theme.css"), themeSnippets[1].code)
      const html = await readFile(join(cwd, "index.html"), "utf8")
      await writeFile(
        join(cwd, "index.html"),
        html.replace(/<main[^>]*><\/main>/, themeSnippets[2].code),
      )
      let entry = await readFile(join(cwd, "main.tsx"), "utf8")
      if (framework === "react")
        entry = `import {createRoot} from 'react-dom/client'\nimport Example from './Example'\n${themeSnippets[0].code}\ncreateRoot(document.getElementById('app')!).render(<Example />)`
      else if (framework === "solid")
        entry = `import {render} from 'solid-js/web'\nimport Example from './Example'\n${themeSnippets[0].code}\nrender(() => <Example />, document.getElementById('app')!)`
      else
        entry = entry.replace(
          "import '@destyler/ready-prototype/theme.css'\nimport './app.css'",
          themeSnippets[0].code,
        )
      await writeFile(join(cwd, "main.tsx"), entry)
      const examples = [
        ...["Checkbox", "Select", "Dialog"].map((component) => [
          component,
          snippet(title, component),
        ]),
        ["ControlledSelect", controlledSelectSnippet(title)],
      ]
      for (const [component, code] of examples) {
        await writeFile(
          join(
            cwd,
            framework === "vue"
              ? "App.vue"
              : framework === "svelte"
                ? "App.svelte"
                : "Example.tsx",
          ),
          code,
        )
        await writeFile(
          join(cwd, `visual-${component}-build.log`),
          run(manager, ["run", "build"], cwd),
        )
        await writeFile(
          join(cwd, `visual-${component}-types.log`),
          run(manager, ["run", "check"], cwd),
        )
        const emitted = (
          await Promise.all(
            (await readdir(assets))
              .filter((name) => name.endsWith(".css"))
              .map((name) => readFile(join(assets, name), "utf8")),
          )
        ).join("\n")
        assert.match(emitted, /\[data-rd-theme\]\.my-theme/)
        assert.match(emitted, /--rd-accent:\s*#7c3aed/)
        assert.match(
          await readFile(join(cwd, "dist/index.html"), "utf8"),
          /class="my-theme"/,
        )
      }
    }
    results.push({
      framework,
      manager,
      integrity: packed.integrity,
      ...(seedLocks ? { seedLocks } : {}),
      install: "pass",
      ...(pnpm ? { frozen: "pass" } : {}),
      build: "pass",
      types: "pass",
      adapters,
      ...(visualDocs
        ? { visualSnippets: 4, theme: "emitted source verified" }
        : {}),
    })
  } catch (error) {
    const detail = `${error.message}\n${error.stdout ?? ""}\n${error.stderr ?? ""}`
    await writeFile(join(cwd, "failure.log"), detail)
    results.push({ framework, error: detail })
  }
  console.log(JSON.stringify(results.at(-1)))
  await writeFile(
    join(folder, "results.json"),
    JSON.stringify(results, null, 2),
  )
}
if (results.some((result) => result.error)) process.exitCode = 1
