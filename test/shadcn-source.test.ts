import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createHash } from "node:crypto"
import test from "node:test"
import { readyRecipeContracts } from "../packages/system/dist/index.js"

const snapshot = JSON.parse(
  readFileSync(
    new URL("../packages/presets/shadcn/UPSTREAM.json", import.meta.url),
    "utf8",
  ),
)

test("source audit maps every Ready family to the pinned official registry", () => {
  assert.equal(snapshot.revision, "4aaea19d9cff3e0908e12a8c1d504b8c5ec34610")
  assert.deepEqual(
    Object.keys(snapshot.components).sort(),
    Object.keys(readyRecipeContracts).sort(),
  )
  for (const [name, mapping] of Object.entries(snapshot.components) as [
    string,
    { kind: string; files: string[] },
  ][]) {
    assert.ok(["reference", "extension"].includes(mapping.kind), name)
    assert.ok(mapping.files.length, name)
    for (const file of mapping.files) {
      assert.match(snapshot.sources[file].sha256, /^[a-f0-9]{64}$/)
      assert.ok(Array.isArray(snapshot.sources[file].classes))
    }
  }
  assert.equal(snapshot.components["qr-code"].kind, "extension")
  assert.equal(snapshot.components.select.kind, "reference")
  assert.equal(snapshot.sources.select.slots["select-trigger"].length, 1)
  assert.ok(
    snapshot.sources.select.slots["select-trigger"][0].includes(
      "data-[size=default]:h-9",
    ),
  )
})

test("unstyled upstream primitive wrappers have no visual class definitions", () => {
  assert.deepEqual(snapshot.sources["aspect-ratio"].classes, [])
  assert.deepEqual(snapshot.sources.collapsible.classes, [])
  assert.equal(
    snapshot.sources.sonner.styleVariables["--normal-bg"],
    "var(--popover)",
  )
  assert.ok(
    snapshot.sources.calendar.classNames.caption_label[0].includes(
      "font-medium",
    ),
  )
})

test("current official docs Base Nova source inventory covers every Ready family", () => {
  const nova = JSON.parse(
    readFileSync(
      new URL("../packages/presets/shadcn/UPSTREAM-NOVA.json", import.meta.url),
      "utf8",
    ),
  )
  assert.equal(nova.preview.defaultStyle, "base-nova")
  assert.deepEqual(
    Object.keys(nova.components).sort(),
    Object.keys(readyRecipeContracts).sort(),
  )
  assert.equal(Object.keys(nova.sources).length, 39)
  assert.ok(
    nova.sources.textarea,
    "Combobox dependencies include the original textarea source",
  )
  for (const source of Object.values(nova.sources) as {
    sha256: string
    classes: string[]
  }[]) {
    assert.match(source.sha256, /^[a-f0-9]{64}$/)
    assert.ok(Array.isArray(source.classes))
  }
  assert.match(
    nova.sources.select.slots["select-trigger"][0],
    /data-\[size=default\]:h-8/,
  )
  assert.match(nova.sources.dialog.slots["dialog-content"][0], /sm:max-w-sm/)
  assert.equal(nova.siteTheme.light.primary, "oklch(0% 0 0)")
})

test("official Base Nova Tailwind state variants are pinned for real render comparisons", () => {
  const css = readFileSync(
    new URL(
      "./fixtures/shadcn-nova-reference/upstream-tailwind.css",
      import.meta.url,
    ),
  )
  assert.equal(
    createHash("sha256").update(css).digest("hex"),
    "4c371f7a1ff5d219ae2f7ff28bd256b4346fd546fe46fbae22092e57db2f0fae",
  )
  assert.match(
    css.toString(),
    /@custom-variant data-horizontal[\s\S]*?\[data-orientation="horizontal"\]/,
  )
})
