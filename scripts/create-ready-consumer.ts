// Creates files only. Run npm install/build/check yourself in the printed directory.
import { mkdir, readFile, writeFile, readdir, stat } from "node:fs/promises"
import { resolve, join } from "node:path"
import { fileURLToPath } from "node:url"
const root = fileURLToPath(new URL("../", import.meta.url))
const [framework, destination, archive, mode, presetFlag, ...extra] =
  process.argv.slice(2)
const ui = mode === "--ui"
if (mode && !ui) throw Error("Expected --ui or no mode")
const preset = presetFlag?.replace(/^--preset=/, "") ?? "shadcn"
if (
  extra.length ||
  (presetFlag && (!ui || !presetFlag.startsWith("--preset="))) ||
  !["shadcn", "element-plus"].includes(preset)
)
  throw Error("Expected --ui [--preset=shadcn|element-plus]")
const presetName = "@destyler-ui/preset-" + preset
const configs = {
  react: {
    deps: [
      "react",
      "react-dom",
      "@types/react",
      "@types/react-dom",
      "@vitejs/plugin-react",
    ],
    plugin: "import plugin from '@vitejs/plugin-react'",
    check: "tsc --noEmit",
    jsx: "react-jsx",
  },
  solid: {
    deps: ["solid-js", "vite-plugin-solid"],
    plugin: "import plugin from 'vite-plugin-solid'",
    check: "tsc --noEmit",
    jsx: "preserve",
    jsxImportSource: "solid-js",
  },
  vue: {
    deps: ["vue", "@vitejs/plugin-vue", "vue-tsc"],
    plugin: "import plugin from '@vitejs/plugin-vue'",
    check: "vue-tsc --noEmit",
  },
  svelte: {
    deps: ["svelte", "@sveltejs/vite-plugin-svelte", "svelte-check"],
    plugin: "import {svelte as plugin} from '@sveltejs/vite-plugin-svelte'",
    check: "svelte-check --tsconfig ./tsconfig.json",
  },
}
if (!Object.hasOwn(configs, framework) || !destination || !archive)
  throw Error(
    "Usage: node scripts/create-ready-consumer.ts react|vue|solid|svelte EMPTY_DIRECTORY /absolute/package.tgz",
  )
const config = configs[framework],
  cwd = resolve(destination),
  tarball = resolve(archive)
if (!(await stat(tarball)).isFile())
  throw Error("Expected a local tarball file")
await mkdir(cwd, { recursive: true })
if ((await readdir(cwd)).length)
  throw Error(
    "Destination must be empty; existing files will not be overwritten",
  )
const versions = JSON.parse(await readFile(join(root, "package.json"), "utf8"))
const dependencies = Object.fromEntries(
  ["vite", "typescript", `@destyler-kit/${framework}`, ...config.deps].map(
    (name) => {
      const version =
        versions.dependencies?.[name] ?? versions.devDependencies?.[name]
      if (!version) throw Error(`Missing pinned version for ${name}`)
      return [name, version]
    },
  ),
)
dependencies[ui ? `@destyler-ui/${framework}` : "@destyler/ready-prototype"] =
  `file:${tarball}`
if (ui) {
  const styles = JSON.parse(
    await readFile(
      join(root, "artifacts/system-packages/results.json"),
      "utf8",
    ),
  )
  for (const name of ["@destyler-ui/system", presetName]) {
    const entry = styles.find((record) => record.name === name)
    if (!entry || !(await stat(entry.archive)).isFile())
      throw Error("Run npm run pack:system first")
    dependencies[name] = "file:" + entry.archive
  }
  await writeFile(
    join(cwd, "destyler.config.ts"),
    "import { defineConfig } from '@destyler-ui/system'\nimport preset from '" +
      presetName +
      "'\nexport default defineConfig({presets:[preset()]})\n",
  )
}
await writeFile(
  join(cwd, "package.json"),
  JSON.stringify(
    {
      name: `ready-${framework}-consumer`,
      private: true,
      type: "module",
      scripts: {
        dev: "vite --host 127.0.0.1",
        build: "vite build",
        check: config.check,
      },
      dependencies,
    },
    null,
    2,
  ),
)
await writeFile(
  join(cwd, "vite.config.mjs"),
  `${config.plugin}\n${ui ? "import Destyler from '@destyler-ui/system/vite'" : ""}\nexport default { plugins: [plugin()${ui ? ",Destyler()" : ""}] }\n`,
)
await writeFile(
  join(cwd, "tsconfig.json"),
  JSON.stringify(
    {
      compilerOptions: {
        target: "ES2022",
        lib: ["ES2022", "DOM", "DOM.Iterable"],
        module: "ESNext",
        moduleResolution: "Bundler",
        strict: true,
        skipLibCheck: true,
        noEmit: true,
        esModuleInterop: true,
        isolatedModules: true,
        allowJs: framework === "svelte",
        types: ["vite/client", ...(ui ? ["@destyler-ui/system/client"] : [])],
        ...(config.jsx ? { jsx: config.jsx } : {}),
        ...(config.jsxImportSource
          ? { jsxImportSource: config.jsxImportSource }
          : {}),
      },
      include: ["*.ts", "*.tsx", "*.vue", "*.svelte"],
      exclude: ["node_modules", "dist"],
    },
    null,
    2,
  ),
)
if (framework === "svelte")
  await writeFile(join(cwd, "svelte.config.js"), "export default {}\n")
const markdown = await readFile(
  join(root, "packages/shared/QUICKSTART.md"),
  "utf8",
)
let files = 0
for (const match of markdown.matchAll(
  /```\w+ file=(common|react|vue|solid|svelte)\/([\w.-]+)\n([\s\S]*?)\n```/g,
)) {
  if (match[1] !== "common" && match[1] !== framework) continue
  const source = ui
    ? match[3]
        .replaceAll(
          `@destyler/ready-prototype/${framework}`,
          `@destyler-ui/${framework}`,
        )
        .replaceAll(
          "@destyler/ready-prototype/theme.css",
          "virtual:destyler.css",
        )
        .replaceAll("@destyler/ready-prototype/", `@destyler-ui/${framework}/`)
        .replaceAll("--rd-accent:", "--rd-system-colors--primary:")
        .replaceAll("--rd-on-accent:", "--rd-system-colors--onPrimary:")
        .replaceAll("--rd-radius:", "--rd-system-radii--md:")
    : match[3]
  await writeFile(join(cwd, match[2]), `${source}\n`)
  files++
}
if (files < 3) throw Error("Documented consumer source blocks are missing")
if (ui && framework === "solid") {
  // The public tarball preserves JSX until the consumer compiler can bind refs.
  // This fixture uses real root/subpath component exports and catches mount
  // policies accidentally erased by the package bundler.
  await writeFile(
    join(cwd, "packed-solid-interactions.tsx"),
    await readFile(
      join(root, "scripts/fixtures/solid-packed-interactions.tsx"),
    ),
  )
  const source = await readFile(join(cwd, "main.tsx"), "utf8")
  const marker = "</>, document.getElementById('app')!)"
  if (!source.includes(marker))
    throw Error("Solid quickstart mount marker missing")
  await writeFile(
    join(cwd, "main.tsx"),
    "import { SolidPackedInteractions } from './packed-solid-interactions'\n" +
      source.replace(marker, "  <SolidPackedInteractions />\n" + marker),
  )
}

console.log(
  `Created documented ${framework} consumer in ${cwd}. Run npm install, npm run check, npm run build there.`,
)
