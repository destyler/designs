import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import {
  access,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  symlink,
  writeFile,
} from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { catalog } from "../playground/catalog.ts"
import { scenariosFor } from "../playground/scenarios.ts"
import {
  getImplementationUrl,
  getInstallUrl,
  getUsageSource,
} from "../playground/usage-source.ts"

const root = fileURLToPath(new URL("../", import.meta.url))
const artifactDir = join(root, "artifacts")
const readyPackage = join(root, "packages", "shared")
const frameworks = [
  { name: "React", extension: "tsx", checker: "typescript/bin/tsc" },
  { name: "Vue", extension: "vue", checker: "vue-tsc/bin/vue-tsc.js" },
  { name: "Solid", extension: "tsx", checker: "typescript/bin/tsc" },
  {
    name: "Svelte",
    extension: "svelte",
    checker: "svelte-check/bin/svelte-check",
  },
]
const entries = Object.keys(catalog).flatMap((component) =>
  scenariosFor(component).map(({ name, demo }) => ({
    component,
    scenario: name,
    demo,
  })),
)
const installLink = new URL(getInstallUrl())
const revision = new URL(
  getImplementationUrl("Checkbox", "React"),
).pathname.match(/^\/destyler\/designs\/blob\/([a-f0-9]{40})\/packages\//)?.[1]
assert.equal(installLink.origin, "https://github.com")
assert.equal(
  installLink.pathname,
  "/destyler/designs/blob/main/packages/shared/UI-QUICKSTART.md",
)
assert.ok(revision, "Implementation links must use an immutable Ready revision")
async function assertLinkedContents(path) {
  const linked = execFileSync("git", ["show", `${revision}:${path}`], {
    cwd: root,
  })
  assert.deepEqual(
    linked,
    await readFile(join(root, path)),
    `Storybook link has stale contents: ${path}`,
  )
}
await access(join(readyPackage, "UI-QUICKSTART.md"))
assert.equal(
  Object.keys(catalog).length,
  46,
  "Expected the complete Ready catalog",
)
await mkdir(artifactDir, { recursive: true })
const scratch = await mkdtemp(join(artifactDir, "storybook-source-check-"))

try {
  // Resolve the snippets' real public exports. No global npm link, source
  // rewriting, production artifact, or extra dependency is needed.
  const scope = join(scratch, "node_modules", "@destyler-ui")
  await mkdir(scope, { recursive: true })
  const packages = JSON.parse(
    await readFile(join(artifactDir, "ui-packages/results.json"), "utf8"),
  )
  assert.equal(packages.length, 4, "Build all four UI packages first")
  for (const pack of packages) {
    const destination = join(scope, pack.framework)
    await mkdir(destination)
    execFileSync(
      "tar",
      ["-xzf", pack.archive, "--strip-components=1", "-C", destination],
      { cwd: root },
    )
  }

  for (const { name, extension, checker } of frameworks) {
    const framework = name.toLowerCase()
    const dir = join(scratch, framework)
    await mkdir(dir)
    for (const { component, scenario, demo } of entries) {
      const source = getUsageSource(component, name, demo)
      assert.ok(
        source.includes(`from '@destyler-ui/${framework}'`),
        `${name} ${component}: incorrect package import`,
      )
      assert.ok(
        source.includes("import 'virtual:destyler.css'"),
        `${name} ${component}: missing theme import`,
      )
      assert.doesNotMatch(source, /theme\.css|shadcn-ready\.css/)
      assert.doesNotMatch(
        source,
        /\bv-bind\s*=|\{\s*\.\.\./,
        `${name} ${component}: consumer code must use explicit props`,
      )
      const assertAttributes = (componentName, args) => {
        const opening = source.match(
          new RegExp(`<${componentName}(?=\\s|>)((?:[^>]|=>)*)>`),
        )?.[1]
        assert.ok(
          opening !== undefined,
          `${name} ${componentName}: missing component markup`,
        )
        for (const key of Object.keys(args).filter(
          (key) => args[key] !== undefined,
        )) {
          const prop =
            componentName === "Label" && name === "React" && key === "for"
              ? "htmlFor"
              : key
          const attribute =
            name === "Vue"
              ? prop.replace(/[A-Z]/g, (letter) => "-" + letter.toLowerCase())
              : prop
          assert.match(
            opening,
            new RegExp(
              `\\s${name === "Vue" && demo.controlled && key === (demo.controlled === "select" ? "value" : "checked") ? "v-model:" : ":?"}${attribute}\\s*=`,
            ),
            `${name} ${componentName}: missing explicit ${attribute} prop`,
          )
        }
      }
      assertAttributes(component, demo.args)
      if (demo.child && typeof demo.child !== "string")
        assertAttributes(demo.child.component, demo.child.args)
      if (demo.action) assertAttributes(component, { controller: true })
      const link = getImplementationUrl(component, name)
      const target = new URL(link)
      const path = target.pathname.match(
        /^\/destyler\/designs\/blob\/[a-f0-9]{40}\/packages\/([a-z]+\/src\/components\/[a-z0-9-]+\/[a-z0-9-]+\.[a-z]+)$/,
      )?.[1]
      assert.equal(target.origin, "https://github.com")
      assert.ok(
        path?.startsWith(`${framework}/`),
        `${name} ${component}: invalid implementation target`,
      )
      assert.ok(
        target.pathname.startsWith(`/destyler/designs/blob/${revision}/`),
        `${name} ${component}: mixed implementation revision`,
      )
      await access(join(root, "packages", path))
      await assertLinkedContents(`packages/${path}`)
      await assertLinkedContents(
        `packages/${path.replace(/[^/]+$/, "types.ts")}`,
      )
      await writeFile(
        join(dir, `${component}-${scenario}.${extension}`),
        source,
      )
    }

    const config = join(dir, "tsconfig.json")
    await writeFile(
      config,
      JSON.stringify({
        compilerOptions: {
          target: "ES2022",
          module: "ESNext",
          moduleResolution: "Bundler",
          strict: true,
          skipLibCheck: true,
          types: ["vite/client"],
          lib: ["DOM", "DOM.Iterable", "ES2022"],
          ...(name === "Solid"
            ? { jsx: "preserve", jsxImportSource: "solid-js" }
            : { jsx: "react-jsx" }),
        },
        include: [`*.${extension}`],
      }),
    )
    if (name === "Svelte")
      await writeFile(join(dir, "svelte.config.js"), "export default {}\n")
    const flags =
      name === "Svelte"
        ? ["--workspace", dir, "--tsconfig", config]
        : ["--noEmit", "-p", config]
    execFileSync(
      process.execPath,
      [join(root, "node_modules", checker), ...flags],
      { cwd: root, stdio: "inherit" },
    )
    console.log(
      `Storybook usage source: ${name} checked ${entries.length}/${entries.length} snippets.`,
    )
  }
} finally {
  await rm(scratch, { recursive: true, force: true })
}
