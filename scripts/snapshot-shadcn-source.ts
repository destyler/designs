/** Snapshot static class strings from the official, immutable New York registry.
 * Pass a local checkout's apps/v4/registry/new-york-v4/ui directory.
 * This is development tooling; it never installs or executes upstream components.
 */
import { readFileSync, writeFileSync } from "node:fs"
import { createHash } from "node:crypto"
import { join, resolve } from "node:path"
import ts from "typescript"

const revision = "4aaea19d9cff3e0908e12a8c1d504b8c5ec34610"
const [input, themeFile, globalFile, novaStyle, previewFile] =
  process.argv.slice(2)
const nova = Boolean(novaStyle && previewFile)
if (!input || !themeFile || !globalFile)
  throw new Error(
    "Pass the pinned registry UI directory, themes.ts and app/globals.css",
  )
const output = resolve(
  nova
    ? "packages/presets/shadcn/UPSTREAM-NOVA.json"
    : "packages/presets/shadcn/UPSTREAM.json",
)
const direct = {
  "aspect-ratio": ["aspect-ratio"],
  avatar: ["avatar"],
  breadcrumbs: ["breadcrumb"],
  carousel: ["carousel", "button"],
  fieldset: ["field"],
  label: ["label"],
  separator: ["separator"],
  "scroll-area": ["scroll-area"],
  splitter: ["resizable"],
  field: ["field", "input"],
  "otp-input": ["input-otp"],
  "toggle-group": ["toggle-group", "toggle"],
  calendar: ["calendar", "button"],
  collapse: ["accordion"],
  "navigation-menu": ["navigation-menu"],
  pagination: ["pagination", "button"],
  tabs: ["tabs"],
  menu: ["dropdown-menu"],
  "hover-card": ["hover-card"],
  popover: ["popover"],
  toast: ["sonner"],
  tooltip: ["tooltip"],
  toggle: ["toggle"],
  progress: ["progress"],
  collapsible: ["collapsible"],
  checkbox: ["checkbox", "label"],
  select: ["select", "label", "field"],
  switch: ["switch", "label"],
  dialog: ["dialog", "button"],
  "radio-group": ["radio-group", "label"],
  slider: ["slider"],
  combobox: ["combobox", "command", "input-group"],
} as const
// Such components do not have a 1:1 New York counterpart. Source patterns
// guide their extension styling, without claiming parity to a nonexistent part.
const extensions = {
  clipboard: ["input-group", "button"],
  "color-picker": ["input", "popover", "button"],
  dynamic: ["input-group", "field", "button"],
  edit: ["input-group", "button"],
  "file-upload": ["input", "attachment", "button"],
  steps: ["button", "separator"],
  tree: ["collapsible", "button"],
  "floating-panel": ["dialog", "card", "button"],
  "qr-code": ["card"],
  signature: ["card", "button"],
  timer: ["button", "badge"],
  tour: ["popover", "dialog", "button"],
  "number-input": ["input-group", "input", "button"],
} as const

const components = Object.fromEntries(
  [
    ...Object.entries(direct).map(([key, files]) => [
      key,
      { kind: "reference", files },
    ]),
    [
      "avatar-group",
      { kind: nova ? "reference" : "extension", files: ["avatar"] },
    ],
    ...Object.entries(extensions).map(([key, files]) => [
      key,
      { kind: "extension", files },
    ]),
  ].sort(([a], [b]) => String(a).localeCompare(String(b))),
)
const files = [
  ...new Set([
    ...Object.values(direct).flat(),
    ...Object.values(extensions).flat(),
    ...(nova ? ["textarea"] : []),
  ]),
].sort()
const snapshot = Object.fromEntries(
  files.map((file) => {
    const registry = nova
      ? JSON.parse(readFileSync(join(input, file + ".json"), "utf8"))
      : undefined
    const content = nova
      ? registry.files.find((entry: { path: string }) =>
          entry.path.endsWith("/" + file + ".tsx"),
        )?.content
      : readFileSync(join(input, file + ".tsx"), "utf8")
    if (typeof content !== "string")
      throw new Error("Missing component source: " + file)
    const ast = ts.createSourceFile(
      file + ".tsx",
      content,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    )
    const classes = new Set<string>()
    const slots: Record<string, string[]> = {}
    const classNames: Record<string, string[]> = {}
    const styleVariables: Record<string, string> = {}
    const variantClasses: Record<
      string,
      { base: string[]; variants: Record<string, Record<string, string[]>> }
    > = {}
    const literals = (node: ts.Node): string[] => {
      if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
        return [node.text]
      // Only static class alternatives or class assembly arguments, not
      // identifiers, conditions, prop names or function bodies.
      if (ts.isJsxExpression(node))
        return node.expression ? literals(node.expression) : []
      if (ts.isCallExpression(node)) return node.arguments.flatMap(literals)
      if (ts.isConditionalExpression(node))
        return [...literals(node.whenTrue), ...literals(node.whenFalse)]
      if (
        ts.isBinaryExpression(node) &&
        node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
      )
        return literals(node.right)
      if (ts.isArrayLiteralExpression(node))
        return node.elements.flatMap(literals)
      return []
    }
    const visit = (node: ts.Node) => {
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const attrs = node.attributes.properties.filter(ts.isJsxAttribute)
        const slot = attrs.find(
          (a) => a.name.getText(ast) === "data-slot",
        )?.initializer
        const cls = attrs.find(
          (a) => a.name.getText(ast) === "className",
        )?.initializer
        const style = attrs.find(
          (a) => a.name.getText(ast) === "style",
        )?.initializer
        if (style && ts.isJsxExpression(style) && style.expression) {
          const collectVariables = (node: ts.Node) => {
            if (
              ts.isPropertyAssignment(node) &&
              ts.isStringLiteral(node.name) &&
              node.name.text.startsWith("--") &&
              ts.isStringLiteral(node.initializer)
            )
              styleVariables[node.name.text] = node.initializer.text
            else ts.forEachChild(node, collectVariables)
          }
          collectVariables(style.expression)
        }
        const named = attrs.find(
          (a) => a.name.getText(ast) === "classNames",
        )?.initializer
        if (
          named &&
          ts.isJsxExpression(named) &&
          named.expression &&
          ts.isObjectLiteralExpression(named.expression)
        ) {
          for (const entry of named.expression.properties) {
            if (!ts.isPropertyAssignment(entry)) continue
            const key = entry.name.getText(ast)
            const values = literals(entry.initializer)
            if (values.length) {
              classNames[key] = values
              values.forEach((v) => classes.add(v))
            }
          }
        }

        if (cls) {
          const values = literals(cls)
          values.forEach((v) => classes.add(v))
          if (slot && ts.isStringLiteral(slot) && values.length)
            slots[slot.text] = [
              ...new Set([...(slots[slot.text] ?? []), ...values]),
            ]
        }
      }
      if (ts.isCallExpression(node) && node.expression.getText(ast) === "cva") {
        const parent = node.parent
        const key = ts.isVariableDeclaration(parent)
          ? parent.name.getText(ast)
          : "anonymous"
        const base = node.arguments[0] ? literals(node.arguments[0]) : []
        const variants: Record<string, Record<string, string[]>> = {}
        const options = node.arguments[1]
        if (options && ts.isObjectLiteralExpression(options)) {
          const variantObject = options.properties.find(
            (p) =>
              ts.isPropertyAssignment(p) && p.name.getText(ast) === "variants",
          )
          if (
            variantObject &&
            ts.isPropertyAssignment(variantObject) &&
            ts.isObjectLiteralExpression(variantObject.initializer)
          ) {
            for (const axis of variantObject.initializer.properties) {
              if (
                !ts.isPropertyAssignment(axis) ||
                !ts.isObjectLiteralExpression(axis.initializer)
              )
                continue
              const values: Record<string, string[]> = {}
              for (const value of axis.initializer.properties) {
                if (ts.isPropertyAssignment(value))
                  values[value.name.getText(ast).replace(/^['"]|['"]$/g, "")] =
                    literals(value.initializer)
              }
              variants[axis.name.getText(ast)] = values
            }
          }
        }
        variantClasses[key] = { base, variants }
        ;[
          ...base,
          ...Object.values(variants).flatMap((v) => Object.values(v).flat()),
        ].forEach((v) => classes.add(v))
      }
      ts.forEachChild(node, visit)
    }
    visit(ast)
    return [
      file,
      {
        sha256: createHash("sha256").update(content).digest("hex"),
        slots,
        classNames,
        styleVariables,
        variantClasses,
        classes: [...classes],
      },
    ]
  }),
)
const themeSource = readFileSync(themeFile, "utf8")
const themeAst = ts.createSourceFile(
  "themes.ts",
  themeSource,
  ts.ScriptTarget.Latest,
  true,
)
const nameOf = (node: ts.PropertyName) =>
  ts.isIdentifier(node) || ts.isStringLiteral(node) ? node.text : ""
const property = (obj: ts.ObjectLiteralExpression, key: string) =>
  obj.properties.find(
    (p): p is ts.PropertyAssignment =>
      ts.isPropertyAssignment(p) && nameOf(p.name) === key,
  )?.initializer
let zinc: ts.ObjectLiteralExpression | undefined
const findZinc = (node: ts.Node) => {
  if (ts.isObjectLiteralExpression(node)) {
    const name = property(node, "name")
    if (name && ts.isStringLiteral(name) && name.text === "zinc") zinc = node
  }
  ts.forEachChild(node, findZinc)
}
findZinc(themeAst)
if (!zinc) throw new Error("Zinc theme not found")
const vars = property(zinc, "cssVars")
if (!vars || !ts.isObjectLiteralExpression(vars))
  throw new Error("Zinc CSS variables not found")
const modes = Object.fromEntries(
  ["light", "dark"].map((mode) => {
    const data = property(vars, mode)
    if (!data || !ts.isObjectLiteralExpression(data))
      throw new Error("Zinc mode not found: " + mode)
    return [
      mode,
      Object.fromEntries(
        data.properties.map((p) => {
          if (!ts.isPropertyAssignment(p) || !ts.isStringLiteral(p.initializer))
            throw new Error("Unexpected Zinc token")
          return [nameOf(p.name), p.initializer.text]
        }),
      ),
    ]
  }),
)
const globalSource = readFileSync(globalFile, "utf8")
const siteModes = Object.fromEntries(
  [":root", ".dark"].map((selector) => {
    const block = globalSource.split("\n" + selector + " {")[1]?.split("\n}")[0]
    if (!block) throw new Error("Missing upstream global theme " + selector)
    return [
      selector === ":root" ? "light" : "dark",
      Object.fromEntries(
        [...block.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2]]),
      ),
    ]
  }),
)
const radii = Object.fromEntries(
  [...globalSource.matchAll(/(--radius-[a-z0-9]+):\s*([^;]+);/g)].map(
    (match) => [match[1], match[2]],
  ),
)
if (!radii["--radius-md"])
  throw new Error("Missing upstream radius definitions")
writeFileSync(
  output,
  JSON.stringify(
    {
      revision,
      directory: nova
        ? "registry/base-nova/ui"
        : "apps/v4/registry/new-york-v4/ui",
      ...(nova
        ? {
            registry: "https://ui.shadcn.com/r/styles/base-nova/",
            registryProvenance:
              "Live published registry source; each file has its own content hash, not assumed to match the pinned git revision.",
            preview: {
              defaultStyle: "base-nova",
              sha256: createHash("sha256")
                .update(readFileSync(previewFile!))
                .digest("hex"),
            },
            style: {
              path: "apps/v4/registry/styles/style-nova.css",
              sha256: createHash("sha256")
                .update(readFileSync(novaStyle!))
                .digest("hex"),
            },
            siteTheme: siteModes,
          }
        : {}),
      components,
      sources: snapshot,
      zinc: {
        sha256: createHash("sha256").update(themeSource).digest("hex"),
        modes,
      },
      globals: {
        sha256: createHash("sha256").update(globalSource).digest("hex"),
        radii,
      },
    },
    null,
    2,
  ) + "\n",
)
console.log(
  Object.keys(components).length +
    " Destyler families mapped to " +
    files.length +
    " exact upstream files",
)
