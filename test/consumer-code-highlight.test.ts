import test from "node:test"
import assert from "node:assert/strict"
import { tokenizeSource } from "../examples/ready-docs/source-view.ts"

test("source highlighting preserves every byte, including long CSS and hostile-looking text", () => {
  const samples = [
    "",
    'import { Switch } from "@destyler-kit/react"\n// comment\n<Switch.Root checked={true}> & <script>alert(1)</script>',
    '/* Zinc */\n[data-design="shadcn"] { --radius: 0.625rem; color: red; }\n',
    "'unterminated string\n<!-- comment without close",
    'const value = "x";\n'.repeat(20_000),
    "/*".repeat(40_000),
  ]
  for (const sample of samples) {
    const tokens = tokenizeSource(sample)
    assert.equal(
      tokens.map((token) => token.text).join(""),
      sample,
      "Highlighting does not alter displayed or copied source",
    )
    assert.ok(tokens.length <= 12_002, "Highlight token count stays bounded")
  }
})
