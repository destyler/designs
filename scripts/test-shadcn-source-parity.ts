/**
 * Compare real CSS computed from the pinned registry's extracted className
 * strings with System CSS on the corresponding Kit anatomy. This is a style
 * fixture, not a substitute for actual framework interaction/browser tests.
 */
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { compile } from "@tailwindcss/node"
import { chromium } from "playwright"
import {
  createSystem,
  readyRecipeContracts,
} from "../packages/system/dist/index.js"
import { presetShadcn } from "../packages/presets/shadcn/dist/index.js"

const nova = process.argv.includes("--nova")
const snapshot = JSON.parse(
  readFileSync(
    nova
      ? "packages/presets/shadcn/UPSTREAM-NOVA.json"
      : "packages/presets/shadcn/UPSTREAM.json",
    "utf8",
  ),
)
const classes = (file: string, slot: string) => {
  const source = snapshot.sources[file]
  if (slot === "@sonner-theme") return source.classes[0] ?? ""
  if (nova && file === "progress" && slot === "progress")
    slot = "progress-track"
  if (nova && file === "combobox" && slot === "combobox-content")
    return source.slots[slot][0].replace(
      "max-h-(--available-height)",
      "max-h-[min(252px,var(--available-height))]",
    )
  if (nova && file === "carousel" && slot === "carousel-previous") {
    const v = snapshot.sources.button.variantClasses.buttonVariants
    return [
      ...v.base.map((value: string) => value.replace(/\brounded-lg\b/g, "")),
      ...v.variants.variant.outline,
      ...v.variants.size["icon-sm"],
      source.slots[slot][0],
    ].join(" ")
  }
  if (slot === "@toggle-outline") {
    const v = source.variantClasses.toggleVariants
    return [
      ...v.base,
      ...v.variants.variant.outline,
      ...v.variants.size.default,
    ].join(" ")
  }
  if (slot === "@toggle-group-item") {
    const v = snapshot.sources.toggle.variantClasses.toggleVariants
    return [
      ...v.base,
      ...v.variants.variant.outline,
      ...v.variants.size.default,
      ...source.slots["toggle-group-item"].slice(0, 1),
    ].join(" ")
  }
  if (slot === "@calendar-caption")
    return source.classNames.caption_label.slice(0, 2).join(" ")
  if (slot.startsWith("@")) return source.classNames[slot.slice(1)][0]
  const values = source.slots[slot] as string[]
  assert.ok(values?.length, file + "/" + slot)
  if (slot === "tabs-trigger") return values.join(" ")
  return values[0]
}
const cases = [
  {
    file: "select",
    slot: "select-trigger",
    part: "trigger",
    attrs: 'data-size="default"',
    body: "Studio",
    properties: [
      "height",
      "borderRadius",
      "fontSize",
      "lineHeight",
      "whiteSpace",
      "paddingLeft",
      "gap",
      "backgroundColor",
    ],
  },
  {
    file: "select",
    slot: "select-content",
    part: "content",
    attrs:
      'data-state="open" style="--radix-select-content-available-height:540px;--available-height:540px;--reference-width:128px"',
    body: "Content",
    properties: [
      "maxHeight",
      "overflowX",
      "overflowY",
      "minWidth",
      "borderRadius",
      "zIndex",
      "backgroundColor",
    ],
  },
  {
    file: "select",
    slot: "select-item",
    part: "item",
    attrs: "data-disabled",
    body: "Disabled",
    properties: [
      "display",
      "borderRadius",
      "fontSize",
      "lineHeight",
      "paddingTop",
      "paddingLeft",
      "paddingRight",
      "opacity",
      "pointerEvents",
      "userSelect",
    ],
  },
  {
    file: "checkbox",
    slot: "checkbox",
    part: "control",
    attrs: 'data-state="checked"',
    body: "",
    properties: [
      "width",
      "height",
      "borderRadius",
      "backgroundColor",
      "borderTopColor",
    ],
  },
  {
    file: "switch",
    slot: "switch",
    part: "control",
    attrs: 'data-state="checked" data-size="default"',
    body: "",
    properties: ["width", "height", "backgroundColor", "borderTopWidth"],
  },
  {
    file: "radio-group",
    slot: "radio-group-item",
    part: "item-control",
    attrs: 'data-state="checked"',
    body: "",
    properties: [
      "width",
      "height",
      "borderTopColor",
      "borderTopWidth",
      "backgroundColor",
    ],
  },
  {
    file: "slider",
    slot: "slider-thumb",
    part: "thumb",
    attrs: 'data-state="idle"',
    body: "",
    properties: [
      "width",
      "height",
      "backgroundColor",
      "borderTopWidth",
      "borderTopColor",
    ],
  },
  {
    file: "dialog",
    slot: "dialog-content",
    part: "content",
    attrs: 'data-state="open"',
    body: "Content",
    properties: [
      "width",
      "borderRadius",
      "paddingTop",
      "gap",
      "backgroundColor",
    ],
  },
  {
    file: "avatar",
    slot: "avatar",
    part: "root",
    attrs: 'data-size="default"',
    body: "Avatar",
    properties: [
      "width",
      "height",
      "display",
      "borderRadius",
      "position",
      "overflow",
      "userSelect",
    ],
  },
  {
    file: "breadcrumb",
    slot: "breadcrumb-list",
    part: "list",
    attrs: "",
    body: "Home / Settings",
    properties: ["display", "gap", "alignItems", "fontSize", "flexWrap"],
  },
  {
    file: "label",
    slot: "label",
    part: "root",
    attrs: "",
    body: "Label",
    properties: [
      "display",
      "gap",
      "alignItems",
      "fontSize",
      "fontWeight",
      "lineHeight",
      "userSelect",
    ],
  },
  {
    file: "progress",
    slot: "progress",
    part: "track",
    attrs: "",
    body: "",
    properties: [
      "width",
      "height",
      "position",
      "borderRadius",
      "overflow",
      "backgroundColor",
    ],
  },
  {
    file: "popover",
    slot: "popover-content",
    part: "content",
    attrs: 'data-state="open" style="--available-width:900px"',
    body: "Popover",
    properties: [
      "width",
      "paddingTop",
      "borderRadius",
      "backgroundColor",
      "zIndex",
    ],
  },
  {
    file: "hover-card",
    slot: "hover-card-content",
    part: "content",
    attrs: 'data-state="open"',
    body: "Hover card",
    properties: [
      "width",
      "paddingTop",
      "borderRadius",
      "backgroundColor",
      "zIndex",
    ],
  },
  {
    file: "tooltip",
    slot: "tooltip-content",
    part: "content",
    attrs: 'data-state="open"',
    body: "Hint",
    properties: [
      "paddingTop",
      "paddingLeft",
      "fontSize",
      "lineHeight",
      "borderRadius",
      "backgroundColor",
      "color",
      "zIndex",
    ],
  },
  {
    file: "accordion",
    slot: "accordion-trigger",
    part: "item-trigger",
    attrs: 'data-state="closed"',
    body: "Accordion",
    properties: [
      "display",
      "alignItems",
      "gap",
      "paddingTop",
      "paddingBottom",
      "borderRadius",
      "fontSize",
      "lineHeight",
    ],
  },
  {
    file: "pagination",
    slot: "pagination",
    part: "root",
    attrs: "",
    body: "Pages",
    properties: ["display", "width", "justifyContent"],
  },
  {
    file: "dropdown-menu",
    slot: "dropdown-menu-content",
    part: "content",
    attrs:
      'data-state="open" style="--radix-dropdown-menu-content-available-height:540px;--available-height:540px"',
    body: "Menu",
    properties: [
      "maxHeight",
      "minWidth",
      "paddingTop",
      "borderRadius",
      "overflowX",
      "overflowY",
      "backgroundColor",
      "zIndex",
    ],
  },
  {
    file: "dropdown-menu",
    slot: "dropdown-menu-item",
    part: "item",
    attrs: "data-disabled",
    body: "Disabled",
    properties: [
      "display",
      "gap",
      "paddingTop",
      "paddingLeft",
      "borderRadius",
      "fontSize",
      "lineHeight",
      "opacity",
      "pointerEvents",
      "userSelect",
    ],
  },
  {
    file: "toggle",
    slot: "@toggle-outline",
    part: "root",
    attrs: 'data-state="on"',
    body: "Bold",
    properties: [
      "minWidth",
      "height",
      "paddingLeft",
      "fontSize",
      "lineHeight",
      "fontWeight",
      "gap",
      "whiteSpace",
      "borderRadius",
      "backgroundColor",
      "color",
    ],
  },
  {
    file: "tabs",
    slot: "tabs-trigger",
    part: "trigger",
    attrs: 'data-state="active" data-selected',
    body: "Overview",
    properties: [
      "display",
      "gap",
      "paddingTop",
      "paddingLeft",
      "borderRadius",
      "fontSize",
      "lineHeight",
      "backgroundColor",
      "borderTopColor",
      "color",
    ],
  },
  {
    file: "tabs",
    slot: "tabs",
    part: "root",
    attrs: 'data-orientation="horizontal"',
    body: "Tabs",
    properties: ["display", "gap", "flexDirection"],
  },
  {
    file: "calendar",
    slot: "@calendar-caption",
    part: "month",
    attrs: "",
    body: "December",
    properties: ["fontSize", "fontWeight", "userSelect"],
  },
  {
    file: "calendar",
    slot: "@weekday",
    part: "table-header",
    attrs: "",
    body: "Mo",
    properties: ["fontSize", "fontWeight", "userSelect", "color"],
  },
  {
    file: "navigation-menu",
    slot: "navigation-menu-list",
    part: "list",
    attrs: "",
    body: "Navigation",
    properties: ["display", "alignItems", "justifyContent", "gap"],
  },
  {
    file: "field",
    slot: "field-set",
    part: "root",
    attrs: "",
    body: "Settings",
    properties: ["display", "flexDirection", "gap"],
  },
  {
    file: "input",
    slot: "input",
    part: "input",
    attrs: "",
    body: "Name",
    properties: [
      "width",
      "height",
      "paddingTop",
      "paddingLeft",
      "borderRadius",
      "fontSize",
      "lineHeight",
      "backgroundColor",
      "borderTopColor",
    ],
  },
  {
    file: "input-otp",
    slot: "input-otp-slot",
    part: "input",
    attrs: "",
    body: "1",
    properties: [
      "width",
      "height",
      "borderRadius",
      "fontSize",
      "lineHeight",
      "borderTopColor",
    ],
  },
  {
    file: "scroll-area",
    slot: "scroll-area-viewport",
    part: "viewport",
    attrs: "",
    body: "Scroll",
    properties: ["width", "transitionProperty"],
  },
  {
    file: "combobox",
    slot: "combobox-content",
    part: "content",
    attrs:
      'data-open data-state="open" style="--available-height:600px; --anchor-width:200px; --available-width:900px"',
    body: "Options",
    properties: [
      "maxHeight",
      "borderRadius",
      "backgroundColor",
      "borderTopWidth",
    ],
  },
  {
    file: "combobox",
    slot: "combobox-item",
    part: "item",
    attrs: "data-disabled",
    body: "Disabled",
    properties: [
      "display",
      "gap",
      "paddingTop",
      "paddingLeft",
      "paddingRight",
      "borderRadius",
      "fontSize",
      "lineHeight",
      "opacity",
      "pointerEvents",
      "userSelect",
    ],
  },
  {
    file: "carousel",
    slot: "carousel",
    part: "root",
    attrs: "",
    body: "Carousel",
    properties: ["position"],
  },
  {
    file: "carousel",
    slot: "carousel-previous",
    part: "prev-trigger",
    attrs: "",
    body: "←",
    properties: ["width", "height", "borderRadius"],
  },
  {
    file: "separator",
    slot: "separator",
    part: "root",
    attrs: 'data-orientation="horizontal"',
    body: "",
    properties: ["usedWidth", "usedHeight", "flexShrink"],
  },
  {
    file: "resizable",
    slot: "resizable-panel-group",
    part: "root",
    attrs: 'aria-orientation="horizontal"',
    body: "Splitter",
    properties: ["display", "flexDirection"],
  },
  {
    file: "toggle-group",
    slot: "toggle-group",
    part: "root",
    attrs: 'style="--gap:0" data-spacing="0"',
    body: "Group",
    properties: ["display", "alignItems", "gap", "borderRadius"],
  },
  {
    file: "sonner",
    slot: "@sonner-theme",
    part: "root",
    attrs: "",
    body: "Toast",
    properties: ["backgroundColor", "color", "borderTopColor", "borderRadius"],
  },
] as const
const names: Record<string, keyof typeof readyRecipeContracts> = {
  field: "fieldset",
  resizable: "splitter",
  sonner: "toast",
  input: "field",
  "input-otp": "otp-input",
  breadcrumb: "breadcrumbs",
  accordion: "collapse",
  "dropdown-menu": "menu",
}
const recipeFor = (file: string) =>
  names[file] ?? (file as keyof typeof readyRecipeContracts)
const referenced = Object.entries(snapshot.components)
  .filter(([, value]) => (value as { kind: string }).kind === "reference")
  .map(([name]) => name)
  .sort()
const compared = [
  ...new Set([
    ...cases.map((c) => recipeFor(c.file)),
    "aspect-ratio",
    "collapsible",
    // AvatarGroup/dot are measured using actual native adapters and the
    // pinned avatar-group source geometry in test-avatar-carousel-browser.ts.
    ...(nova ? ["avatar-group"] : []),
  ]),
].sort()
assert.deepEqual(
  compared,
  referenced,
  "Every source reference needs an explicit visual comparison or unstyled primitive declaration",
)
const variables = (obj: Record<string, string>) =>
  Object.entries(obj)
    .map(([name, value]) => "--" + name + ":" + value + ";")
    .join("")
const { light, dark } = nova ? snapshot.siteTheme : snapshot.zinc.modes
const colorKeys = [
  "background",
  "foreground",
  "input",
  "border",
  "popover",
  "popover-foreground",
  "muted",
  "muted-foreground",
  "primary",
  "primary-foreground",
  "accent",
  "accent-foreground",
  "ring",
  "destructive",
]
const radiusTheme = Object.entries(snapshot.globals.radii)
  .map(([name, value]) => name + ":" + value + ";")
  .join("")
const sourceCSS = await compile(
  `@import "tailwindcss";
@custom-variant dark (&:is(.dark *));
@theme inline {
  ${radiusTheme}
  ${colorKeys.map((name) => "--color-" + name + ":var(--" + name + ");").join("")}
}
${nova ? readFileSync("test/fixtures/shadcn-nova-reference/upstream-tailwind.css", "utf8") + "@layer base { * { @apply border-border outline-ring/50; } body { @apply bg-background text-foreground; } }" : ""}
:root {${variables(light)}}
.dark {${variables(dark)}}`,
  { base: process.cwd(), onDependency: () => {} },
)
const native = sourceCSS.build(
  cases.flatMap((c) => classes(c.file, c.slot).split(/\s+/)),
)
const system = createSystem({
  presets: [presetShadcn({ style: nova ? "nova" : "new-york" })],
}).generateCSS()
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_PATH,
})
try {
  const page = await browser.newPage({
    reducedMotion: "reduce",
    viewport: { width: 900, height: 700 },
  })
  const failures: string[] = []
  for (const width of [900, 360]) {
    await page.setViewportSize({ width, height: 700 })
    for (const mode of ["default", "dark"]) {
      for (const c of cases) {
        // Each side receives its own stylesheet and equivalent semantic state.
        // Kit's positioner and hidden-input adaptations are deliberately not
        // conflated with Radix's own DOM.
        const sonnerStyle =
          c.slot === "@sonner-theme"
            ? 'style="' +
              Object.entries(snapshot.sources.sonner.styleVariables)
                .map(([k, v]) => k + ":" + v)
                .join(";") +
              '; background-color:var(--normal-bg);color:var(--normal-text);border:1px solid var(--normal-border);border-radius:var(--border-radius)"'
            : ""
        const sourceState = nova
          ? [
              c.attrs.includes('data-state="checked"') ? "data-checked" : "",
              c.attrs.includes('data-state="open"') ? "data-open" : "",
              c.attrs.includes('data-state="active"') ? "data-active" : "",
              c.attrs.includes('data-state="on"') ? "data-pressed" : "",
              c.attrs.includes('data-orientation="horizontal"')
                ? "data-horizontal"
                : "",
              c.file === "toggle-group" ? 'data-size="default"' : "",
            ].join(" ")
          : ""
        const upstream = `<html class="${mode === "dark" ? "dark" : ""}"><style>${native}</style><div id="target" class="${classes(c.file, c.slot).replaceAll('"', "&quot;")}" ${c.attrs} ${sourceState} ${sonnerStyle}>${c.body}</div></html>`
        const recipe = recipeFor(c.file)
        const wrappers =
          c.file === "dialog"
            ? '<div data-scope="dialog" data-part="positioner">'
            : ""
        const rootAttrs = `class="rd-component" data-rd-recipe="${recipe}" data-rd-size="md" data-rd-variant="${recipe === "select" || recipe === "toggle" ? "outline" : "solid"}" data-rd-orientation="horizontal"`
        const targetAttrs = `id="target" data-scope="${recipe}" data-part="${c.part}" ${recipe === "calendar" && c.part === "month" ? 'class="rd-calendar-month"' : ""} ${c.attrs}`
        const targets = readyRecipeContracts[recipe].targets as
          | Record<string, string>
          | undefined
        const markup =
          c.part === "root" && targets?.root === ":scope"
            ? `<div ${rootAttrs} ${targetAttrs}>${c.body}</div>`
            : `<div ${rootAttrs}>${wrappers}<div ${targetAttrs}>${c.body}</div>${wrappers ? "</div>" : ""}</div>`
        const ready = `<html data-rd-theme="${mode}"><style>body { margin: 0; }${system}</style>${markup}</html>`
        const values = async (html: string) => {
          await page.setContent(html)
          return page.locator("#target").evaluate((el, properties) => {
            const style = getComputedStyle(el)
            const ctx = document.createElement("canvas").getContext("2d")!
            return Object.fromEntries(
              properties.map((p) => {
                if (p === "usedWidth" || p === "usedHeight") {
                  const rect = el.getBoundingClientRect()
                  return [
                    p,
                    String(p === "usedWidth" ? rect.width : rect.height),
                  ]
                }
                const value = style[p as keyof CSSStyleDeclaration]
                if (
                  p === "borderRadius" &&
                  typeof value === "string" &&
                  /^\d+(?:\.\d+)?(?:e\+\d+)?(?:px|%)$/i.test(value)
                ) {
                  // rounded-full, 999px and 50% on a circular or pill box
                  // yield the same used radius after CSS overlap reduction.
                  const rect = el.getBoundingClientRect()
                  const half = Math.min(rect.width, rect.height) / 2
                  return [
                    p,
                    String(
                      Math.min(
                        half,
                        value.endsWith("%")
                          ? (parseFloat(value) *
                              Math.min(rect.width, rect.height)) /
                              100
                          : parseFloat(value),
                      ),
                    ),
                  ]
                }
                if (
                  (p.endsWith("Color") || p === "color") &&
                  typeof value === "string"
                ) {
                  // CSS serializes identical white/translucent white in several
                  // color spaces. Compare actual sRGB pixel values, not syntax.
                  ctx.clearRect(0, 0, 1, 1)
                  ctx.fillStyle = value
                  ctx.fillRect(0, 0, 1, 1)
                  return [
                    p,
                    Array.from(ctx.getImageData(0, 0, 1, 1).data).join(","),
                  ]
                }
                return [p, value]
              }),
            )
          }, c.properties)
        }
        const expected = await values(upstream)
        const actual = await values(ready)
        for (const property of c.properties) {
          if (actual[property] !== expected[property])
            failures.push(
              `${width}px ${mode} ${c.file}.${c.part} ${property}: ready=${actual[property]} upstream=${expected[property]}`,
            )
        }
      }
    }
  }
  assert.deepEqual(failures, [], failures.join("\n"))
  console.log(
    (nova
      ? "Official Base Nova source style fixture: "
      : "Pinned New York source style fixture: ") +
      cases.length * 4 +
      " slot/mode/viewport comparisons passed",
  )
} finally {
  await browser.close()
}
