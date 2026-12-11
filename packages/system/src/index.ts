import { readyRecipeContracts } from "./recipe-contract.js"
import type {
  ReadyRecipe,
  RecipeSlot,
  RecipeOptions,
} from "./recipe-contract.js"
export * from "./recipe-contract.js"

/** Build-time design system, independent of rendering frameworks. */
export type TokenTree = { [key: string]: string | number | TokenTree }
export type Style = { [property: string]: string | number | Style }
export type SlotStyles<S extends string = string> = Partial<Record<S, Style>>
export interface Utility {
  property: string
  tokens?: string
  transform?: (value: string) => string
}
export interface Recipe<S extends string = string> {
  slots: readonly S[]
  base?: SlotStyles<S>
  variants?: Record<string, Record<string, SlotStyles<S>>>
  defaultVariants?: Record<string, string>
  compoundVariants?: readonly {
    when: Record<string, string>
    css: SlotStyles<S>
  }[]
}
export type RecipeVariantProps<R extends Recipe> = {
  [K in keyof NonNullable<R["variants"]>]?: keyof NonNullable<
    R["variants"]
  >[K] &
    string
}
export function defineSlotRecipe<
  const S extends string,
  const R extends Recipe<S>,
>(recipe: R & Recipe<S>): R {
  return recipe
}
/** An existing recipe can be extended without redeclaring its anatomy. */
export type RecipePatch = Omit<Recipe, "slots"> & { slots?: readonly string[] }
export interface Theme {
  tokens?: TokenTree
  semanticTokens?: TokenTree
  /** Theme-specific overrides of semantic values, scoped to data-rd-theme. */
  modes?: Record<string, TokenTree>
  breakpoints?: Record<string, string>
  keyframes?: Record<string, Record<string, Style>>
  textStyles?: Record<string, Style>
  layerStyles?: Record<string, Style>
  animationStyles?: Record<string, Style>
  slotRecipes?: Record<string, RecipePatch>
}
/** Native utility candidates, optionally grouped into readable lines. */
export type AtomicStyle = string | readonly string[]
/** Public component style overrides; atomic styles are compiled by a native engine. */
export type ComponentStyle = Style | AtomicStyle
/** Ready anatomy is available for editor completion before any CSS is generated. */
export type ReadyComponentOverrides<S extends Style = Style> = {
  [R in ReadyRecipe]?: Partial<Record<RecipeSlot<R>, S | AtomicStyle>> & {
    variants?: {
      [A in keyof RecipeOptions<R>]?: Partial<
        Record<
          NonNullable<RecipeOptions<R>[A]> & string,
          Partial<Record<RecipeSlot<R>, S | AtomicStyle>>
        >
      >
    }
  }
}
export type ComponentSlots = Record<string, ComponentStyle>
export type ComponentOverride =
  | ComponentSlots
  | {
      variants: Record<string, Record<string, ComponentSlots>>
      [slot: string]:
        | ComponentStyle
        | Record<string, Record<string, ComponentSlots>>
    }
export interface AtomicStyleContext {
  root: string
  addWatchFile: (file: string) => void
}
export interface AtomicCompileContext extends AtomicStyleContext {
  styles: readonly string[]
}
export interface SystemPlugin {
  name: string
  enforce?: "pre" | "post"
  /** Extend resolved preset and user configuration before validation. */
  config?: (
    config: Readonly<Omit<Config, "plugins" | "presets">>,
  ) => Omit<Config, "plugins" | "presets"> | void
  /** Compile atomic @apply directives using the user's native CSS engine. */
  compileAtomicCSS?: (
    css: string,
    context: AtomicCompileContext,
  ) => Promise<string>
  /** Transform generated visual CSS only; behavior guards are appended afterwards. */
  transformCSS?: (css: string, options: Readonly<GenerateOptions>) => string
}
export const definePlugin = <const T extends SystemPlugin>(plugin: T): T =>
  plugin
/** Optional consumer anatomy contract. The generic engine does not reserve UI component names. */
export interface RecipeContract {
  slots: readonly string[]
  /** Complete prior anatomy declarations supported when extending a current recipe. */
  compatibleSlotSets?: readonly (readonly string[])[]
  targets?: Readonly<Record<string, string>>
  variants: Readonly<Record<string, readonly string[]>>
  defaults: Readonly<Record<string, string>>
}
export interface RecipeScope {
  /** Selector prefix for the component root; empty by default. */
  root?: string
  /** Scope boundary for nested component instances. */
  boundary?: string
}
export interface Config {
  recipeContracts?: Readonly<Record<string, RecipeContract>>
  recipeScope?: RecipeScope
  /** Nonvisual safety rules appended after CSS transformers. */
  behaviorGuards?: Record<string, Style>
  plugins?: readonly SystemPlugin[]
  presets?: readonly Preset[]
  theme?: Theme
  components?: Record<string, ComponentOverride>
  conditions?: Record<string, string>
  utilities?: Record<string, Utility>
  globalCss?: Record<string, Style>
  /** Reset is opt-in, never injected by default. */
  preflight?: Record<string, Style>
}
export interface Preset extends Config {
  name: string
}
export const defineConfig = <const T extends Config>(config: T): T => config
export const definePreset = <const T extends Preset>(preset: T): T => preset
const unsafe = new Set(["__proto__", "prototype", "constructor"])
const identifier = /^[a-zA-Z][a-zA-Z0-9_-]*$/
function key(value: string) {
  if (!identifier.test(value) || unsafe.has(value))
    throw new Error("Invalid system key: " + value)
  return value
}
type Dict = Record<string, unknown>
const plain = (x: unknown): x is Dict =>
  !!x && typeof x === "object" && Object.getPrototypeOf(x) === Object.prototype
function merge(a: Dict, b: Dict): Dict {
  const result = { ...a }
  for (const [k, v] of Object.entries(b)) {
    if (unsafe.has(k)) throw new Error("Invalid configuration key: " + k)
    if (v === undefined) continue
    if (Array.isArray(v)) result[k] = [...v]
    else if (plain(v)) result[k] = merge(plain(result[k]) ? result[k] : {}, v)
    else result[k] = v
  }
  return result
}
function sameSlotSet(a: readonly string[], b: readonly string[]) {
  if (!Array.isArray(a) || !Array.isArray(b)) return false
  const slots = new Set(a)
  return (
    a.length === slots.size &&
    a.length === b.length &&
    b.length === new Set(b).size &&
    b.every((slot) => slots.has(slot))
  )
}
/** Keep additive contract migrations compatible with overrides of a complete
 * inherited recipe. New recipes and other explicit slot lists remain strict.
 */
function mergeConfig(previous: Config, patch: Config): Config {
  const result = merge(previous as Dict, patch as Dict) as Config
  for (const [name, recipe] of Object.entries(patch.theme?.slotRecipes ?? {})) {
    const slots = recipe.slots
    if (!Array.isArray(slots) || !slots.length) continue
    const inherited = previous.theme?.slotRecipes?.[name]?.slots
    const contract = result.recipeContracts?.[name]
    if (
      !inherited ||
      !contract?.compatibleSlotSets?.length ||
      !sameSlotSet(inherited, contract.slots) ||
      slots.length >= contract.slots.length ||
      !slots.every((slot) => contract.slots.includes(slot)) ||
      !contract.compatibleSlotSets.some((prior) => sameSlotSet(prior, slots))
    )
      continue
    // Array replacement still applies except for deliberately supported
    // complete previous contracts. Current inherited slot styles stay intact.
    result.theme!.slotRecipes![name].slots = [...inherited]
  }
  return result
}
function flatten(
  tree: TokenTree = {},
  prefix = "",
  result: Record<string, string> = {},
) {
  for (const [name, value] of Object.entries(tree)) {
    if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(name) || unsafe.has(name))
      throw new Error("Invalid token segment: " + name)
    const path = prefix ? prefix + "." + name : name
    if (value !== null && typeof value === "object" && !Array.isArray(value))
      flatten(value, path, result)
    else if (typeof value !== "string" && typeof value !== "number")
      throw new Error("Invalid token: " + path)
    else result[path] = String(value)
  }
  return result
}
const ordered = (obj: object) => Object.keys(obj).sort()
const varName = (path: string) => "--rd-system-" + path.replaceAll(".", "--")
const cssValue = (value: string) => {
  if (/[;{}]/.test(value) || !value.trim())
    throw new Error("Invalid CSS value: " + value)
  return value
}
const cssProperty = (value: string) => {
  if (!/^(?:--[a-zA-Z0-9_-]+|[a-zA-Z][a-zA-Z0-9-]*)$/.test(value))
    throw new Error("Invalid CSS property: " + value)
  return value.startsWith("--")
    ? value
    : value.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())
}
const reference = /\{([a-zA-Z][\w.-]*)\}/g
export interface GenerateOptions {
  components?: readonly string[]
}
export function createSystem(config: Config) {
  let resolved: Config = {}
  const installed = new Set<string>()
  const plugins: SystemPlugin[] = []
  function install(preset: Preset, stack: Set<Preset>) {
    if (stack.has(preset)) throw new Error("Preset cycle: " + preset.name)
    key(preset.name)
    if (installed.has(preset.name))
      throw new Error("Duplicate preset: " + preset.name)
    stack.add(preset)
    for (const child of preset.presets ?? []) install(child, stack)
    stack.delete(preset)
    if (installed.has(preset.name))
      throw new Error("Duplicate preset: " + preset.name)
    installed.add(preset.name)
    plugins.push(...(preset.plugins ?? []))
    const {
      name: _name,
      presets: _presets,
      plugins: _plugins,
      ...rest
    } = preset
    resolved = mergeConfig(resolved, rest)
  }
  for (const preset of config.presets ?? []) install(preset, new Set())
  plugins.push(...(config.plugins ?? []))
  const { presets: _presets, plugins: _plugins, ...root } = config
  resolved = mergeConfig(resolved, root)
  const pluginNames = new Set<string>()
  for (const plugin of plugins) {
    key(plugin.name)
    if (pluginNames.has(plugin.name))
      throw new Error("Duplicate plugin: " + plugin.name)
    pluginNames.add(plugin.name)
    if (
      plugin.enforce !== undefined &&
      plugin.enforce !== "pre" &&
      plugin.enforce !== "post"
    )
      throw new Error("Invalid plugin order: " + plugin.name)
  }
  const priority = (plugin: SystemPlugin) =>
    plugin.enforce === "pre" ? -1 : plugin.enforce === "post" ? 1 : 0
  plugins.sort((a, b) => priority(a) - priority(b))
  for (const plugin of plugins) {
    const extension = plugin.config?.(resolved)
    if (extension) {
      if ("presets" in extension || "plugins" in extension)
        throw new Error(
          "Plugin cannot register more presets or plugins: " + plugin.name,
        )
      resolved = mergeConfig(resolved, extension)
    }
  }
  // User configuration has final precedence over plugin defaults.
  resolved = mergeConfig(resolved, root)
  const theme = resolved.theme ?? {}
  const raw = flatten(theme.tokens)
  const semantic = flatten(theme.semanticTokens)
  for (const path of Object.keys(semantic))
    if (path in raw) throw new Error("Duplicate token: " + path)
  const tokens = { ...raw, ...semantic }
  // Detect variable-name collisions before generating output.
  const names = new Set<string>()
  for (const path of Object.keys(tokens)) {
    const name = varName(path)
    if (names.has(name)) throw new Error("Token variable collision: " + path)
    names.add(name)
  }
  const token = (path: string) => {
    if (!Object.hasOwn(tokens, path)) throw new Error("Unknown token: " + path)
    return "var(" + varName(path) + ")"
  }
  const references = (value: string) =>
    cssValue(value.replace(reference, (_, path: string) => token(path)))
  function validateTokens(values: Record<string, string>) {
    const done = new Set<string>()
    function visit(path: string, stack: Set<string>) {
      if (done.has(path)) return
      if (stack.has(path)) throw new Error("Token cycle: " + path)
      if (!Object.hasOwn(values, path))
        throw new Error("Unknown token: " + path)
      stack.add(path)
      for (const match of values[path].matchAll(reference))
        visit(match[1], stack)
      references(values[path])
      stack.delete(path)
      done.add(path)
    }
    for (const path of ordered(values)) visit(path, new Set())
  }
  validateTokens(tokens)
  const modes = Object.fromEntries(
    Object.entries(theme.modes ?? {}).map(([mode, tree]) => {
      key(mode)
      if (mode === "default") throw new Error("Reserved theme mode: default")
      const overrides = flatten(tree)
      for (const path of Object.keys(overrides))
        if (!Object.hasOwn(semantic, path))
          throw new Error("Mode may only override semantic token: " + path)
      validateTokens({ ...tokens, ...overrides })
      return [mode, overrides]
    }),
  )
  const conditions = { ...resolved.conditions }
  for (const [name, value] of Object.entries(theme.breakpoints ?? {})) {
    key(name)
    if (Object.hasOwn(conditions, name))
      throw new Error("Duplicate condition: " + name)
    conditions[name] = "@media (min-width: " + cssValue(value) + ")"
  }
  for (const [name, selector] of Object.entries(conditions)) {
    key(name)
    if (
      /[{};]/.test(selector) ||
      (!selector.startsWith("@media ") &&
        !selector.startsWith("@container ") &&
        !selector.startsWith("&"))
    )
      throw new Error("Invalid condition: " + name)
  }
  const utilities = resolved.utilities ?? {}
  const compositions = {
    textStyle: theme.textStyles,
    layerStyle: theme.layerStyles,
    animationStyle: theme.animationStyles,
  }
  function declarations(
    selector: string,
    style: Style,
    stack: string[] = [],
  ): string {
    let out = "",
      body = ""
    const nested: [string, Style][] = []
    for (const [property, value] of Object.entries(style)) {
      if (property in compositions) {
        if (typeof value !== "string")
          throw new Error("Invalid composition: " + property)
        const id = property + "." + value
        if (stack.includes(id)) throw new Error("Composition cycle: " + id)
        const composition =
          compositions[property as keyof typeof compositions]?.[value]
        if (!composition) throw new Error("Unknown composition: " + id)
        out += declarations(selector, composition, [...stack, id])
        continue
      }
      if (typeof value === "object") {
        nested.push([property, value])
        continue
      }
      const utility = Object.hasOwn(utilities, property)
        ? utilities[property]
        : undefined
      const path = utility?.tokens ? utility.tokens + "." + value : undefined
      let result =
        path && Object.hasOwn(tokens, path)
          ? token(path)
          : references(String(value))
      if (utility?.transform) result = cssValue(utility.transform(result))
      body += cssProperty(utility?.property ?? property) + ":" + result + ";"
    }
    if (body) out += selector + "{" + body + "}\n"
    for (const [name, sub] of nested) {
      let c: string
      if (
        name.startsWith("&") ||
        name.startsWith("@media ") ||
        name.startsWith("@container ")
      ) {
        if (/[{};]/.test(name))
          throw new Error("Invalid nested recipe selector: " + name)
        c = name
      } else {
        if (!name.startsWith("_") || !Object.hasOwn(conditions, name.slice(1)))
          throw new Error("Unknown condition: " + name)
        c = conditions[name.slice(1)]
      }
      out += c.startsWith("@")
        ? c + "{\n" + declarations(selector, sub, stack) + "}\n"
        : declarations(c.replaceAll("&", selector), sub, stack)
    }
    return out
  }
  // Components can be styled directly without a visual preset. Only
  // anatomy and finite adapter variants are registered, never visual CSS.
  const contracts: Record<string, RecipeContract> = {
    ...resolved.recipeContracts,
  }
  const directReady = new Set<string>()
  const directRecipes: Record<string, Recipe> = {}
  for (const name of Object.keys(resolved.components ?? {})) {
    if (Object.hasOwn(theme.slotRecipes ?? {}, name)) continue
    const canonical = Object.hasOwn(contracts, name)
      ? contracts[name]
      : Object.hasOwn(readyRecipeContracts, name)
        ? readyRecipeContracts[name as keyof typeof readyRecipeContracts]
        : undefined
    if (!canonical) continue
    if (!Object.hasOwn(contracts, name)) {
      contracts[name] = canonical
      directReady.add(name)
    }
    directRecipes[name] = {
      slots: canonical.slots,
      variants: Object.fromEntries(
        Object.entries(canonical.variants).map(([axis, values]) => [
          axis,
          Object.fromEntries(values.map((value) => [value, {}])),
        ]),
      ),
      defaultVariants: { ...canonical.defaults },
    }
  }
  // Validate opt-in selectors and anatomy without hardcoding adapter names.
  const safeSelector = (selector: string) => {
    if (/[{};]/.test(selector) || !selector.trim())
      throw new Error("Invalid recipe selector: " + selector)
    return selector
  }
  for (const [name, contract] of Object.entries(contracts)) {
    key(name)
    for (const [slot, target] of Object.entries(contract.targets ?? {})) {
      if (!contract.slots.includes(slot))
        throw new Error("Unknown contract slot: " + name + "." + slot)
      safeSelector(target)
    }
  }
  if (resolved.recipeScope?.root) safeSelector(resolved.recipeScope.root)
  if (resolved.recipeScope?.boundary !== undefined)
    safeSelector(resolved.recipeScope.boundary)
  const scopeOpen = (name: string) => {
    const prefix =
      resolved.recipeScope?.root ??
      (directReady.has(name) ? ".rd-component" : "")
    const boundary =
      resolved.recipeScope?.boundary ??
      (directReady.has(name) ? ".rd-component" : "[data-rd-recipe]")
    return (
      "@scope (" +
      prefix +
      '[data-rd-recipe="' +
      name +
      '"]) to (' +
      boundary +
      "){\n"
    )
  }
  const recipes: Record<string, Recipe> = {
    ...directRecipes,
    ...Object.fromEntries(
      Object.entries(theme.slotRecipes ?? {}).map(([name, recipe]) => {
        if (!recipe.slots)
          throw new Error("Missing slots for new recipe: " + name)
        return [name, { ...recipe, slots: recipe.slots }]
      }),
    ),
  }
  for (const [name, recipe] of Object.entries(recipes)) {
    key(name)
    const slots = new Set(recipe.slots)
    if (slots.size !== recipe.slots.length || !slots.size)
      throw new Error("Invalid slots: " + name)
    for (const slot of slots) key(slot)
    const canonical = contracts[name]
    if (
      canonical &&
      (canonical.slots.some((slot) => !slots.has(slot)) ||
        [...slots].some(
          (slot) => !(canonical.slots as readonly string[]).includes(slot),
        ))
    )
      throw new Error("Recipe anatomy mismatch: " + name)
    function validateStyles(styles?: SlotStyles) {
      for (const [slot, style] of Object.entries(styles ?? {})) {
        if (!slots.has(slot))
          throw new Error("Unknown slot " + name + "." + slot)
        if (style) declarations(".validate", style)
      }
    }
    validateStyles(recipe.base)
    for (const [axis, values] of Object.entries(recipe.variants ?? {})) {
      key(axis)
      for (const [value, style] of Object.entries(values)) {
        key(value)
        validateStyles(style)
      }
    }
    const validateWhen = (when: Record<string, string>) => {
      for (const [axis, value] of Object.entries(when))
        if (!Object.hasOwn(recipe.variants?.[axis] ?? {}, value))
          throw new Error("Unknown variant " + name + "." + axis + "." + value)
    }
    validateWhen(recipe.defaultVariants ?? {})
    for (const variant of recipe.compoundVariants ?? []) {
      validateWhen(variant.when)
      validateStyles(variant.css)
    }
    if (canonical) {
      const variants = canonical.variants
      const defaults = canonical.defaults
      if (
        Object.keys(recipe.variants ?? {}).some(
          (axis) => !Object.hasOwn(variants, axis),
        )
      )
        throw new Error("Unknown adapter variant axis: " + name)
      for (const [axis, values] of Object.entries(variants)) {
        const actual = Object.keys(recipe.variants?.[axis] ?? {})
        if (
          actual.length !== values.length ||
          actual.some((value) => !values.includes(value)) ||
          recipe.defaultVariants?.[axis] !== defaults[axis]
        )
          throw new Error(
            "Adapter recipe variant contract mismatch: " + name + "." + axis,
          )
      }
    }
  }
  function slotSelector(name: string, slot: string) {
    const contract = contracts[name]
    const targets = contract?.targets as Record<string, string> | undefined
    if (targets && Object.hasOwn(targets, slot)) return targets[slot]
    return (
      '[data-scope="' +
      name +
      '"][data-part="' +
      slot.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()) +
      '"]'
    )
  }
  const rootSelector = (name: string, when: Record<string, string>) =>
    ":scope" +
    Object.entries(when)
      .map(([axis, value]) => "[data-rd-" + axis + '="' + value + '"]')
      .join("")
  const overrides = resolved.components ?? {}
  const atomicCompilers = plugins.filter((plugin) => plugin.compileAtomicCSS)
  if (atomicCompilers.length > 1)
    throw new Error(
      "Choose exactly one atomic CSS engine for component overrides",
    )
  function overrideStyles(name: string, override: ComponentOverride) {
    if (!Object.hasOwn(recipes, name))
      throw new Error("Unknown component override: " + name)
    if (!plain(override)) throw new Error("Invalid component override: " + name)
    const { variants, ...slots } = override
    const recipe = recipes[name]
    const entries: [Record<string, string>, ComponentSlots][] = [
      [{}, slots as ComponentSlots],
    ]
    if (variants !== undefined) {
      if (!plain(variants))
        throw new Error("Invalid component variants: " + name)
      for (const [axis, values] of Object.entries(variants)) {
        if (!plain(values))
          throw new Error("Invalid component variant: " + axis)
        for (const [value, styles] of Object.entries(values)) {
          if (!Object.hasOwn(recipe.variants?.[axis] ?? {}, value))
            throw new Error(
              "Unknown variant " + name + "." + axis + "." + value,
            )
          if (!plain(styles))
            throw new Error("Invalid component variant styles")
          entries.push([{ [axis]: value }, styles as ComponentSlots])
        }
      }
    }
    return entries.map(
      ([when, styles]): [
        Record<string, string>,
        Record<string, Style | string>,
      ] => [
        when,
        Object.fromEntries(
          Object.entries(styles).map(([slot, input]) => {
            if (!recipe.slots.includes(slot))
              throw new Error("Unknown slot " + name + "." + slot)
            const invalidAtomic = () =>
              new Error("Invalid atomic style: " + name + "." + slot)
            let style: unknown = input
            if (Array.isArray(style)) {
              if (Array.from(style).some((part) => typeof part !== "string"))
                throw invalidAtomic()
              style = style.join(" ")
            }
            if (typeof style === "string") {
              if (!style.trim() || /[;{}]/.test(style)) throw invalidAtomic()
            } else {
              if (!plain(style))
                throw new Error("Invalid component style: " + name + "." + slot)
              declarations(".validate", style as Style)
            }
            return [slot, style as Style | string]
          }),
        ),
      ],
    )
  }
  for (const [name, override] of Object.entries(overrides))
    overrideStyles(name, override)
  function generateOverrides(options: GenerateOptions) {
    let css = ""
    const styles: string[] = []
    for (const [name, override] of Object.entries(overrides)) {
      if (options.components && !options.components.includes(name)) continue
      const scope = scopeOpen(name)
      let rules = ""
      for (const [when, slots] of overrideStyles(name, override))
        for (const [slot, style] of Object.entries(slots)) {
          const target = slotSelector(name, slot)
          const selector =
            rootSelector(name, when) + (target === ":scope" ? "" : " " + target)
          if (typeof style === "string") {
            styles.push(style)
            rules += selector + "{@apply " + style + ";}\n"
          } else rules += declarations(selector, style)
        }
      if (rules) css += scope + rules + "}\n"
    }
    return { css, styles }
  }
  function generateCSSInternal(
    options: GenerateOptions,
    compiledOverrides: string,
  ) {
    const selected = new Set(options.components ?? ordered(recipes))
    for (const name of selected)
      if (!Object.hasOwn(recipes, name))
        throw new Error("Unknown component: " + name)
    const vars = (values: Record<string, string>) =>
      ordered(values)
        .map((path) => varName(path) + ":" + references(values[path]) + ";")
        .join("")
    let css =
      "@layer theme, base, components, utilities;\n@layer theme{\n:where(:root,[data-rd-theme]){" +
      vars(tokens) +
      "}\n"
    for (const mode of ordered(modes))
      css +=
        ':where([data-rd-theme="' + mode + '"]){' + vars(modes[mode]) + "}\n"
    css += "}\n@layer base{\n"
    for (const [selector, style] of Object.entries(resolved.preflight ?? {}))
      css += declarations(selector, style)
    for (const [selector, style] of Object.entries(resolved.globalCss ?? {}))
      css += declarations(selector, style)
    css += "}\n@layer components{\n"
    if (compiledOverrides) css += "@layer preset, overrides;\n@layer preset{\n"
    for (const [name, frames] of Object.entries(theme.keyframes ?? {})) {
      key(name)
      css += "@keyframes " + name + "{\n"
      for (const [frame, style] of Object.entries(frames)) {
        if (!/^(from|to|\d+(\.\d+)?%)$/.test(frame))
          throw new Error("Invalid keyframe: " + frame)
        css += declarations(frame, style)
      }
      css += "}\n"
    }
    for (const name of ordered(recipes))
      if (selected.has(name)) {
        const recipe = recipes[name]
        css += scopeOpen(name)
        const emit = (
          styles: SlotStyles = {},
          when: Record<string, string> = {},
        ) =>
          Object.entries(styles)
            .map(([slot, style]) =>
              style
                ? declarations(
                    rootSelector(name, when) +
                      (slotSelector(name, slot) === ":scope"
                        ? ""
                        : " " + slotSelector(name, slot)),
                    style,
                  )
                : "",
            )
            .join("")
        css += emit(recipe.base)
        for (const [axis, values] of Object.entries(recipe.variants ?? {}))
          for (const [value, style] of Object.entries(values))
            css += emit(style, { [axis]: value })
        for (const variant of recipe.compoundVariants ?? [])
          css += emit(variant.css, variant.when)
        css += "}\n"
      }
    if (compiledOverrides) {
      // Keep both layers inside components so they stay below the utility
      // layer when the shared cascade order has been established.
      css += "}\n@layer overrides{\n" + compiledOverrides + "}\n"
    }
    css += "}\n"
    for (const plugin of plugins)
      if (plugin.transformCSS) {
        css = plugin.transformCSS(css, options)
        if (typeof css !== "string")
          throw new Error("Invalid CSS plugin output: " + plugin.name)
      }
    // Nonvisual rules cannot be removed by a visual CSS transformer.
    const guards = Object.entries({
      ...(directReady.size
        ? { ".rd-component [hidden]": { display: "none!important" } }
        : {}),
      ...resolved.behaviorGuards,
    })
      .map(([selector, style]) => declarations(safeSelector(selector), style))
      .join("")
    // Important declarations reverse layer order. Protect hidden parts even
    // when a native utility such as flex! is applied to a component slot.
    if (compiledOverrides && guards) css += "@layer theme{\n" + guards + "}\n"
    return css + guards
  }
  function generateCSS(options: GenerateOptions = {}) {
    const { css, styles } = generateOverrides(options)
    if (styles.length)
      throw new Error(
        "Atomic component styles require generateCSSAsync() and a native CSS engine plugin",
      )
    return generateCSSInternal(options, css)
  }
  async function generateCSSAsync(
    options: GenerateOptions = {},
    context: AtomicStyleContext = { root: ".", addWatchFile: () => {} },
  ) {
    const { css, styles } = generateOverrides(options)
    if (!styles.length) return generateCSSInternal(options, css)
    const compiler = atomicCompilers[0]?.compileAtomicCSS
    if (!compiler)
      throw new Error(
        "Atomic component styles require a native CSS engine plugin",
      )
    const compiled = await compiler(css, { ...context, styles })
    if (typeof compiled !== "string" || /@apply\b/.test(compiled))
      throw new Error(
        "Native CSS engine did not compile all atomic component styles",
      )
    return generateCSSInternal(options, compiled)
  }
  /** Theme bridge for external atomic-CSS engines. Values reference the live
   * System variables, so nested mode overrides remain effective. */
  function getTokenTheme(): Record<string, Record<string, string>> {
    const result: Record<string, Record<string, string>> = Object.create(null)
    for (const path of ordered(tokens)) {
      const [group, ...segments] = path.split(".")
      if (!segments.length) continue
      const alias = segments.join("-")
      const values = (result[group] ??= Object.create(null))
      if (Object.hasOwn(values, alias))
        throw new Error("Token theme alias collision: " + group + "." + alias)
      values[alias] = token(path)
    }
    // Media queries cannot read CSS variables.
    result.breakpoints = { ...theme.breakpoints }
    return result
  }
  /** Editor-independent completion catalog, derived from the resolved config. */
  function getAutocomplete() {
    const tokenKeys = ordered(tokens)
    return {
      tokens: tokenKeys,
      references: tokenKeys.map((path) => "{" + path + "}"),
      conditions: ordered(conditions).map((name) => "_" + name),
      utilities: Object.fromEntries(
        ordered(utilities).map((name) => {
          const prefix = utilities[name].tokens
          return [
            name,
            prefix
              ? tokenKeys
                  .filter((path) => path.startsWith(prefix + "."))
                  .map((path) => path.slice(prefix.length + 1))
              : [],
          ]
        }),
      ),
      recipes: Object.fromEntries(
        ordered(recipes).map((name) => [
          name,
          {
            slots: [...recipes[name].slots].sort(),
            variants: Object.fromEntries(
              Object.entries(recipes[name].variants ?? {}).map(
                ([axis, values]) => [axis, ordered(values)],
              ),
            ),
          },
        ]),
      ),
    }
  }
  function generateTypes() {
    const union = (values: string[]) =>
      values.length ? values.map((v) => JSON.stringify(v)).join(" | ") : "never"
    const autocomplete = getAutocomplete()
    return (
      "// Generated by @destyler-ui/system. Do not edit.\n" +
      'import type { Style, AtomicStyle, createSystem, ReadyComponentOverrides } from "@destyler-ui/system";\n' +
      "export type TokenKey = " +
      union(ordered(tokens)) +
      ";\nexport type ConditionKey = " +
      union(ordered(conditions)) +
      ";\nexport type UtilityKey = " +
      union(ordered(utilities)) +
      ";\nexport type RecipeName = " +
      union(ordered(recipes)) +
      ";\nexport interface RecipeSlots {\n" +
      ordered(recipes)
        .map(
          (name) =>
            "  " +
            JSON.stringify(name) +
            ": " +
            union([...recipes[name].slots]) +
            ";",
        )
        .join("\n") +
      "\n}\nexport interface RecipeVariants {\n" +
      ordered(recipes)
        .map(
          (name) =>
            "  " +
            JSON.stringify(name) +
            ": { " +
            Object.entries(recipes[name].variants ?? {})
              .map(
                ([axis, values]) =>
                  JSON.stringify(axis) + "?: " + union(ordered(values)),
              )
              .join("; ") +
            " };",
        )
        .join("\n") +
      "\n}\n" +
      "export type TokenReference = \`{\${TokenKey}}\`;\n" +
      "export interface UtilityValues {\n" +
      Object.entries(autocomplete.utilities)
        .map(
          ([name, values]) =>
            "  " + JSON.stringify(name) + ": " + union(values) + ";",
        )
        .join("\n") +
      "\n}\n" +
      "type CSSValue = (string & {}) | number;\n" +
      "export type SystemStyle = Style & { [K in UtilityKey]?: UtilityValues[K] | TokenReference | CSSValue } & { [K in ConditionKey as \`_\${K}\`]?: SystemStyle };\n" +
      "export type RecipeStyle<R extends RecipeName> = Partial<Record<RecipeSlots[R], SystemStyle>>;\n" +
      "export type ComponentStyle<R extends RecipeName> = Partial<Record<RecipeSlots[R], SystemStyle | AtomicStyle>> & { variants?: { [A in keyof RecipeVariants[R]]?: Partial<Record<NonNullable<RecipeVariants[R][A]> & string, Partial<Record<RecipeSlots[R], SystemStyle | AtomicStyle>>>> } };\n" +
      "export type ComponentOverrides = Omit<ReadyComponentOverrides<SystemStyle>, RecipeName> & { [R in RecipeName]?: ComponentStyle<R> };\n" +
      "export type TypedSystem = Omit<ReturnType<typeof createSystem>, 'token' | 'generateCSS'> & { token(path: TokenKey): string; generateCSS(options?: { components?: readonly RecipeName[] }): string };\n"
    )
  }
  return {
    token,
    generateCSS,
    generateCSSAsync,
    generateTypes,
    getAutocomplete,
    getTokenTheme,
  }
}
