import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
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
