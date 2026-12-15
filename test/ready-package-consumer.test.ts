import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, mkdir, writeFile, readFile, rm } from "node:fs/promises"
import { join, posix } from "node:path"
import { fileURLToPath } from "node:url"
import { execFileSync } from "node:child_process"
const root = fileURLToPath(new URL("../", import.meta.url))

test("Ready packed source package exposes intentional entries and optional framework peers", async () => {
  const folder = await mkdtemp(join(root, "node_modules/.ready-package-"))
  try {
    const [packed] = JSON.parse(
      execFileSync(
        "npm",
        [
          "pack",
          "./artifacts/ready-source",
          "--json",
          "--ignore-scripts",
          "--pack-destination",
          folder,
          "--cache",
          "/tmp/ready-pack-cache",
        ],
        { cwd: root, encoding: "utf8" },
      ),
    )
    assert.ok(
      packed.files.every(
        (file) =>
          !/(?:^|\/)(?:test|examples|node_modules|artifacts)(?:\/|$)/.test(
            file.path,
          ),
      ),
    )
    assert.ok(
      packed.files.some((file) => file.path === "THEMING.md"),
      "Packed README theme link resolves inside archive",
    )
    const target = join(folder, "node_modules/@destyler/ready-prototype")
    await mkdir(target, { recursive: true })
    execFileSync("tar", [
      "-xzf",
      join(folder, packed.filename),
      "--strip-components=1",
      "-C",
      target,
    ])
    // Inspect the actual archive, not only the working-tree README. Local links
    // must stay inside the package; repository links must name tracked docs.
    const archiveRevision = "9e24d77df753e0451617b046c2e489c29322c86a"
    const repositoryDocs =
      "https://github.com/destyler/designs/blob/" + archiveRevision + "/"
    const currentDocs = "https://github.com/destyler/designs/blob/main/"
    const files = new Set(packed.files.map((file) => file.path))
    const tracked = new Set(
      execFileSync("git", ["ls-files"], { cwd: root, encoding: "utf8" })
        .trim()
        .split("\n"),
    )
    for (const doc of ["README.md", "THEMING.md"]) {
      const markdown = await readFile(join(target, doc), "utf8")
      const links = [...markdown.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)].map(
        (match) => match[1],
      )
      assert.ok(links.length, `${doc}: expected documentation links`)
      for (const href of links) {
        if (href.startsWith("#")) continue
        if (href.startsWith(repositoryDocs)) {
          assert.doesNotThrow(
            () =>
              execFileSync(
                "git",
                [
                  "cat-file",
                  "-e",
                  archiveRevision +
                    ":" +
                    href.slice(repositoryDocs.length).split(/[?#]/)[0],
                ],
                { cwd: root },
              ),
            `${doc}: missing archived report ${href}`,
          )
        } else if (href.startsWith(currentDocs)) {
          assert.ok(
            tracked.has(href.slice(currentDocs.length).split(/[?#]/)[0]),
            `${doc}: missing repository document ${href}`,
          )
        } else if (/^[a-z]+:/i.test(href)) {
          assert.equal(
            new URL(href).protocol,
            "https:",
            `${doc}: external links must use HTTPS`,
          )
        } else {
          const resolved = posix.normalize(
            posix.join(posix.dirname(doc), href.split(/[?#]/)[0]),
          )
          assert.ok(
            !resolved.startsWith("../") &&
              !posix.isAbsolute(resolved) &&
              files.has(resolved),
            `${doc}: link escapes or is absent from tarball: ${href}`,
          )
        }
      }
      if (doc === "README.md")
        assert.ok(
          links.includes(repositoryDocs + "docs/ready-rtl.md"),
          "Packed RTL link resolves to repository documentation",
        )
    }
    const manifest = JSON.parse(
      await readFile(join(target, "package.json"), "utf8"),
    )
    for (const name of ["react", "vue", "solid", "svelte"])
      assert.ok(manifest.exports[`./${name}`])
    assert.equal(manifest.exports["./theme.css"], "./theme.css")
    assert.equal(manifest.exports["./themes/shadcn.css"], "./themes/shadcn.css")
    assert.ok(files.has("themes/SHADCN-NOTICE.md"))
    assert.ok(files.has("themes/shadcn.css"))
    for (const [peer, metadata] of Object.entries(
      manifest.peerDependenciesMeta,
    ))
      assert.equal(metadata.optional, true, peer)
    assert.deepEqual(manifest.sideEffects, ["**/*.css"])
    const families =
      "Checkbox, Select, Dialog, Switch, Pagination, Progress, Collapsible, Tabs, Toggle, Separator, Fieldset, Avatar, AvatarGroup, AspectRatio, Breadcrumbs, RadioGroup, Field, Label, NumberInput, Slider, FileUpload, OTPInput, ScrollArea, Collapse, Splitter, Steps, Carousel, Calendar, Combobox, Autocomplete, Dynamic, NavigationMenu, Tree, Popover, Tooltip, HoverCard, Menu, FloatingPanel, Toast, Tour, Clipboard, Edit, QRCode, ToggleGroup, ColorPicker, Signature, Timer".split(
        ", ",
      )
    assert.equal(new Set(families).size, 47)
    const { build } = await import("vite")
    for (const framework of ["react", "vue", "solid", "svelte"]) {
      const plugins =
        framework === "react"
          ? [(await import("@vitejs/plugin-react")).default()]
          : framework === "vue"
            ? [(await import("@vitejs/plugin-vue")).default()]
            : framework === "solid"
              ? [(await import("vite-plugin-solid")).default()]
              : [(await import("@sveltejs/vite-plugin-svelte")).svelte()]
      const entry = join(folder, `${framework}.ts`)
      const symbols = [...families, "createToastController"].join(", ")
      const packedEntry = await readFile(
        join(target, manifest.exports[`./${framework}`].default),
        "utf8",
      )
      const exportedFamilies = [
        ...packedEntry.matchAll(
          /^export (?:\{ (?:default as )?([A-Z]\w+) \} from |function ([A-Z]\w+)\()/gm,
        ),
      ].map((match) => match[1] ?? match[2])
      assert.deepEqual(
        exportedFamilies.sort(),
        [...families].sort(),
        `${framework}: exact complete leaf exports`,
      )
      await writeFile(
        entry,
        `import {${symbols}} from '@destyler/ready-prototype/${framework}';import '@destyler/ready-prototype/theme.css';export {${symbols}};`,
      )
      const output = join(folder, `out-${framework}`)
      const modules = []
      plugins.push({
        name: "ready-consumer-graph",
        generateBundle() {
          modules.push(...this.getModuleIds())
        },
      })
      await build({
        root: folder,
        configFile: false,
        logLevel: "error",
        plugins,
        build: {
          outDir: output,
          minify: false,
          lib: {
            entry,
            formats: ["es"],
            fileName: () => "consumer.js",
            cssFileName: "consumer",
          },
        },
      })
      const js = await readFile(join(output, "consumer.js"), "utf8")
      const css = await readFile(join(output, "consumer.css"), "utf8")
      assert.match(
        css,
        /var\(--rd-accent,\s*#3155d9\)/,
        "Packed CSS includes import-only component defaults",
      )
      assert.doesNotMatch(
        css,
        /:root|@property/,
        "Packed CSS does not install global tokens",
      )
      assert.match(
        css,
        /max-height:\s*min\(20rem,\s*var\(--available-height,\s*20rem\)\)/,
        "Packed CSS retains the long-list height cap",
      )
      assert.match(
        css,
        /overflow-y:\s*auto/,
        "Packed CSS retains vertical overflow",
      )
      for (const family of [
        "popover",
        "tooltip",
        "hover-card",
        "menu",
        "floating-panel",
        "toast",
        "tour",
        "clipboard",
        "edit",
        "qr-code",
        "toggle-group",
        "color-picker",
        "signature",
        "timer",
      ]) {
        assert.ok(
          css.includes(`.rd-${family} `),
          `Packed CSS includes the ${family} stylesheet`,
        )
      }
      assert.match(js, /Checkbox/)
      assert.ok(
        modules.some((id) => id.includes(target)),
        "Uses unpacked package, not repository source aliases",
      )
      for (const other of ["react", "vue", "solid", "svelte"].filter(
        (name) => name !== framework,
      ))
        assert.ok(
          !modules.some((id) => id.includes(`/@destyler-kit/${other}/`)),
          `Does not bundle unused ${other} UI adapter`,
        )
      assert.ok(
        !js.includes("React.createElement"),
        `${framework}: JSX must use its own framework transform`,
      )
    }
  } finally {
    await rm(folder, { recursive: true, force: true })
  }
})
