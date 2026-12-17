import assert from "node:assert/strict"
import { test } from "node:test"
import { createSystem } from "@destyler-ui/system"
import LiquidGlass, { mountLiquidGlass } from "../dist/index.js"

test("the plugin can be imported on the server and only changes configured CSS", () => {
  assert.equal(typeof mountLiquidGlass, "function")
  const baseline = createSystem({}).generateCSS()
  assert.doesNotMatch(baseline, /rd-liquid-glass-lens/)
  const changed = createSystem({ plugins: [LiquidGlass()] }).generateCSS()
  assert.ok(changed.startsWith(baseline))
  assert.match(changed, /pointer-events:none/)
  assert.match(changed, /forced-colors:active/)
})
