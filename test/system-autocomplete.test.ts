import test from "node:test"
import assert from "node:assert/strict"
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
  statSync,
  rmSync,
} from "node:fs"
import { join, resolve } from "node:path"
import ts from "typescript"
import { createSystem } from "../packages/system/dist/index.js"
import { generateIntegrationStylesheet } from "../packages/system/dist/integration.js"
import { presetShadcn } from "../packages/presets/shadcn/dist/index.js"

const config = {
  presets: [presetShadcn()],
  theme: {
    tokens: { colors: { brand: { 500: "#abcd12" } } },
    semanticTokens: { colors: { brandAccent: "{colors.brand.500}" } },
    breakpoints: { desktop: "1200px" },
  },
}

test("autocomplete follows resolved presets, nested tokens and project extensions", () => {
  const system = createSystem(config)
  const suggestions = system.getAutocomplete()
  assert.ok(suggestions.tokens.includes("colors.brand.500"))
  assert.ok(suggestions.references.includes("{colors.brandAccent}"))
  assert.ok(suggestions.conditions.includes("_desktop"))
  assert.ok(suggestions.utilities.bg.includes("brand.500"))
  assert.ok(suggestions.utilities.bg.includes("brandAccent"))
  assert.ok(suggestions.recipes.select.slots.includes("trigger"))
  assert.deepEqual(suggestions.recipes.select.variants.size, ["lg", "md", "sm"])
  assert.deepEqual(createSystem({}).getAutocomplete(), {
    tokens: [],
    references: [],
    conditions: [],
    utilities: {},
    recipes: {},
  })
})

test("generated declaration drives actual TypeScript language service completions and errors", () => {
  const root = resolve("artifacts")
  mkdirSync(root, { recursive: true })
  const dir = mkdtempSync(join(root, "system-intellisense-"))
  try {
    const target = join(dir, ".destyler/types.d.ts")
    const css = generateIntegrationStylesheet(dir, config)
    const original = readFileSync(target, "utf8")
    const before = statSync(target).mtimeMs
    assert.equal(generateIntegrationStylesheet(dir, config), css)
    assert.equal(statSync(target).mtimeMs, before)
    assert.equal(original, createSystem(config).generateTypes())
    const filename = join(dir, "example.ts")
    const source = `
import type { TypedSystem, RecipeStyle, RecipeVariants, TokenReference, ComponentOverrides } from './.destyler/types.js'
import { createSystem } from '@destyler-ui/system'
const system: TypedSystem = createSystem({})
system.token('colors.brand.500')
const ref: TokenReference = '{colors.brandAccent}'
const variants: RecipeVariants['select'] = { size: 'sm', variant: 'outline' }
const components: ComponentOverrides = { select: { trigger: ['rounded-lg', 'bg-blue'], variants: { size: { sm: { trigger: ['h-8'] } } } } }
// @ts-expect-error unknown component
const badComponent: ComponentOverrides = { bogus: {} }
// @ts-expect-error unknown slot
const badSlot: ComponentOverrides = { select: { bogus: '' } }
// @ts-expect-error unknown variant
const badSize: ComponentOverrides = { select: { variants: { size: { tiny: { trigger: '' } } } } }
const style: RecipeStyle<'select'> = { trigger: { bg: 'brand.500', _desktop: { rounded: 'md' } } }
// @ts-expect-error unknown token
system.token('colors.missing')
// @ts-expect-error unknown variant
const invalid: RecipeVariants['select'] = { size: 'tiny' }
// @ts-expect-error unknown slot
const bad: RecipeStyle<'select'> = { bogus: {} }
`
    const compilerOptions: ts.CompilerOptions = {
      strict: true,
      noEmit: true,
      skipLibCheck: false,
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.NodeNext,
      moduleResolution: ts.ModuleResolutionKind.NodeNext,
    }
    writeFileSync(filename, source)
    const host: ts.LanguageServiceHost = {
      getScriptFileNames: () => [filename, target],
      getScriptVersion: () => "0",
      getScriptSnapshot: (path) => {
        const content = ts.sys.readFile(path)
        return content === undefined
          ? undefined
          : ts.ScriptSnapshot.fromString(content)
      },
      getCurrentDirectory: () => dir,
      getCompilationSettings: () => compilerOptions,
      getDefaultLibFileName: ts.getDefaultLibFilePath,
      fileExists: ts.sys.fileExists,
      readFile: ts.sys.readFile,
      readDirectory: ts.sys.readDirectory,
      directoryExists: ts.sys.directoryExists,
      getDirectories: ts.sys.getDirectories,
    }
    const service = ts.createLanguageService(host)
    try {
      const diagnostics = [
        ...service.getSemanticDiagnostics(filename),
        ...service.getSemanticDiagnostics(target),
      ]
      assert.equal(
        diagnostics.length,
        0,
        ts.formatDiagnosticsWithColorAndContext(diagnostics, {
          getCanonicalFileName: (name) => name,
          getCurrentDirectory: () => dir,
          getNewLine: () => "\n",
        }),
      )
      for (const [marker, expected] of [
        ["system.token('", "colors.brand.500"],
        ["ref: TokenReference = '", "{colors.brandAccent}"],
        ["size: '", "sm"],
        ["bg: '", "brand.500"],
        ["trigger: { ", "_focusVisible"],
        ["RecipeStyle<'select'> = { ", "content"],
        ["ComponentOverrides = { ", "select"],
        ["ComponentOverrides = { select: { ", "trigger"],
      ]) {
        const position = source.indexOf(marker) + marker.length
        const entries =
          service.getCompletionsAtPosition(filename, position, {})?.entries ??
          []
        assert.ok(
          entries.some((entry) => entry.name === expected),
          expected +
            " missing: " +
            entries.map((entry) => entry.name).slice(0, 10),
        )
      }
    } finally {
      service.dispose()
    }
    generateIntegrationStylesheet(dir, { presets: [presetShadcn()] })
    assert.doesNotMatch(readFileSync(target, "utf8"), /colors\.brand\.500/)
    writeFileSync(target, "// handwritten")
    assert.throws(
      () => generateIntegrationStylesheet(dir, config),
      /Refusing to overwrite/,
    )
    generateIntegrationStylesheet(dir, config, { types: false })
    assert.equal(readFileSync(target, "utf8"), "// handwritten")
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test("external engines get resolved theme aliases with live token references", () => {
  const system = createSystem(config)
  const theme = system.getTokenTheme()
  assert.equal(theme.colors["brand-500"], system.token("colors.brand.500"))
  assert.equal(theme.colors.primary, system.token("colors.primary"))
  assert.equal(theme.sizes["control-md"], system.token("sizes.control.md"))
  assert.equal(theme.breakpoints.desktop, "1200px")
  assert.match(system.generateCSS(), /--rd-system-colors--brand--500:#abcd12/)
  assert.throws(
    () =>
      createSystem({
        theme: {
          tokens: { colors: { "brand-500": "#fff", brand: { 500: "#000" } } },
        },
      }).getTokenTheme(),
    /Token theme alias collision/,
  )
})

test("project recipe patches inherit the preset anatomy and validate new recipes", () => {
  const system = createSystem({
    ...config,
    theme: {
      ...config.theme,
      slotRecipes: {
        select: { base: { trigger: { rounded: "lg" } } },
      },
    },
  })
  assert.match(
    system.generateCSS(),
    /border-radius:var\(--rd-system-radii--lg\)/,
  )
  assert.ok(system.getAutocomplete().recipes.select.slots.includes("trigger"))
  assert.throws(
    () =>
      createSystem({
        theme: {
          slotRecipes: { custom: { base: { root: { display: "grid" } } } },
        },
      }),
    /Missing slots for new recipe: custom/,
  )
})

test("Ready component completion works before generation and without a visual preset", () => {
  const root = resolve("artifacts")
  mkdirSync(root, { recursive: true })
  const dir = mkdtempSync(join(root, "system-ready-intellisense-"))
  try {
    const filename = join(dir, "example.ts")
    const target = join(dir, ".destyler/types.d.ts")
    const system = createSystem({
      components: { select: { trigger: { height: "32px" } } },
    })
    assert.deepEqual(Object.keys(system.getAutocomplete().recipes), ["select"])
    assert.doesNotMatch(system.generateCSS(), /data-rd-recipe="checkbox"/)
    const first = `
import type { ReadyComponentOverrides } from '@destyler-ui/system'
const first: ReadyComponentOverrides = { checkbox: { control: 'rounded' }, select: { trigger: ['flex', 'gap-2'] as const, variants: { size: { sm: { trigger: ['h-8'] } } } } }
// @ts-expect-error unknown component
const invalid: ReadyComponentOverrides = { bogus: {} }
// @ts-expect-error unknown slot
const badSlot: ReadyComponentOverrides = { checkbox: { bogus: '' } }
// @ts-expect-error arrays must contain strings
const invalidArray: ReadyComponentOverrides = { select: { trigger: [1] } }
// @ts-expect-error unknown variant value
const badVariant: ReadyComponentOverrides = { select: { variants: { size: { tiny: { trigger: '' } } } } }
`
    const generated = `
import type { ComponentOverrides, RecipeName } from './.destyler/types.js'
const next: ComponentOverrides = { checkbox: { control: 'rounded' }, select: { trigger: ['h-8'] } }
// @ts-expect-error arrays must contain strings
const invalidNextArray: ComponentOverrides = { select: { trigger: [false] } }
const active: RecipeName = 'select'
// @ts-expect-error checkbox is not a configured CSS recipe
const inactive: RecipeName = 'checkbox'
// @ts-expect-error unknown slot
const badNext: ComponentOverrides = { checkbox: { bogus: '' } }
`
    const options: ts.CompilerOptions = {
      strict: true,
      noEmit: true,
      skipLibCheck: false,
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.NodeNext,
      moduleResolution: ts.ModuleResolutionKind.NodeNext,
    }
    const verify = (source: string, files: string[], markers: string[][]) => {
      writeFileSync(filename, source)
      const service = ts.createLanguageService({
        getScriptFileNames: () => files,
        getScriptVersion: () => "0",
        getScriptSnapshot: (p) => {
          const content = ts.sys.readFile(p)
          return content === undefined
            ? undefined
            : ts.ScriptSnapshot.fromString(content)
        },
        getCurrentDirectory: () => dir,
        getCompilationSettings: () => options,
        getDefaultLibFileName: ts.getDefaultLibFilePath,
        fileExists: ts.sys.fileExists,
        readFile: ts.sys.readFile,
        readDirectory: ts.sys.readDirectory,
        directoryExists: ts.sys.directoryExists,
        getDirectories: ts.sys.getDirectories,
      })
      try {
        const diagnostics = files.flatMap((file) =>
          service.getSemanticDiagnostics(file),
        )
        assert.equal(
          diagnostics.length,
          0,
          ts.formatDiagnosticsWithColorAndContext(diagnostics, {
            getCanonicalFileName: (name) => name,
            getCurrentDirectory: () => dir,
            getNewLine: () => "\n",
          }),
        )
        for (const [marker, expected] of markers) {
          const pos = source.indexOf(marker) + marker.length
          const entries =
            service.getCompletionsAtPosition(filename, pos, {})?.entries ?? []
          assert.ok(
            entries.some((entry) => entry.name === expected),
            expected + " missing",
          )
        }
      } finally {
        service.dispose()
      }
    }
    verify(
      first,
      [filename],
      [
        ["ReadyComponentOverrides = { ", "dialog"],
        ["checkbox: { ", "control"],
      ],
    )
    generateIntegrationStylesheet(dir, {
      components: { select: { trigger: { height: "32px" } } },
    })
    verify(
      first + generated,
      [filename, target],
      [
        ["ComponentOverrides = { checkbox: { control: 'rounded' }, ", "dialog"],
        ["const next: ComponentOverrides = { checkbox: { ", "control"],
      ],
    )
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
