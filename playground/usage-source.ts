import { initialControlledValue, type Demo } from './demo-types.ts'
import type { Framework } from './host'

const packageName = '@destyler-ui'
const implementationRevision = '6f0c2030a2e33cd143a90e577bbd010e1a9e4248'
const indent = (code: string, spaces: number) => code.split('\n').map(line => line ? ' '.repeat(spaces) + line : line).join('\n')
const literal = (value: unknown) => JSON.stringify(value, null, 2)
const attrText = (value: string) => text(value).replace(/"/g, '&quot;')
const vuePropName = (key: string) => key.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase())
const text = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/{/g, '&#123;').replace(/}/g, '&#125;')

export function getInstallUrl(): string {
  return `https://github.com/destyler/designs/blob/main/packages/shared/UI-QUICKSTART.md`
}

export function getImplementationUrl(name: string, framework: Framework): string {
  const folder = framework.toLowerCase()
  const family = name.replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2').replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
  const extension = framework === 'Vue' ? 'vue' : framework === 'Svelte' ? 'svelte' : 'tsx'
  return `https://github.com/destyler/designs/blob/${implementationRevision}/packages/${folder}/src/components/${family}/${family}.${extension}`
}

export function getUsageSource(name: string, framework: Framework, demo: Demo): string {
  const jsx = framework === 'React' || framework === 'Solid'
  const vue = framework === 'Vue'
  const args = { ...demo.args } as Record<string, unknown>
  if (name === 'Label' && framework === 'React') {
    args.htmlFor = args.for
    delete args.for
  }
  const classAttribute = framework === "React" ? "className" : "class"
  const labelKey = framework === 'React' ? 'htmlFor' : 'for'
  const imports = new Set([name])
  if (demo.child && typeof demo.child !== 'string') imports.add(demo.child.component)
  if (demo.action) imports.add('createToastController')

  const declarations: string[] = []
  const binding = (key: string, expression: string) => vue
    ? `:${vuePropName(key)}="${attrText(expression)}"`
    : `${key}={${expression}}`
  const attributesFor = (component: string, values: Record<string, unknown>): string[] => {
    return Object.entries(values).filter(([, value]) => value !== undefined).map(([key, value]) => {
      if (typeof value === 'string') {
        return `${vue ? vuePropName(key) : key}="${attrText(value)}"`
      }
      if (value === null || typeof value !== 'object') return binding(key, literal(value))
      // Arrays and objects stay individually named and typed: the template still
      // shows exactly which prop receives each value, without a spread object.
      const propType = vue
        ? `InstanceType<typeof ${component}>['$props']['${key}']`
        : `ComponentProps<typeof ${component}>['${key}']`
      declarations.push(`const ${key}: ${propType} = ${literal(value)}`)
      return binding(key, key)
    })
  }
  const controlledProp = demo.controlled === 'select' ? 'value' : demo.controlled === 'checkbox' ? 'checked' : undefined
  const initialValue = initialControlledValue(demo.controlled, args)
  const setter = controlledProp === 'value' ? 'setValue' : 'setChecked'
  const event = controlledProp === 'value' ? 'onValueChange' : 'onCheckedChange'
  const attributes = attributesFor(name, Object.fromEntries(Object.entries(args).filter(([key]) => key !== controlledProp)))
  if (controlledProp) {
    if (vue) attributes.push(`v-model:${controlledProp}="${controlledProp}"`)
    else {
      attributes.push(binding(controlledProp, framework === 'Solid' ? `${controlledProp}()` : controlledProp))
      attributes.push(binding(event, framework === 'Svelte' ? `(next) => ${controlledProp} = next` : setter))
    }
  }
  if (demo.action) attributes.push(binding('controller', 'controller'))
  if (jsx) for (const [key, value] of Object.entries(demo.slots ?? {})) attributes.push(binding(key, literal(value)))

  const children: string[] = []
  if (demo.scrollContent) {
    const { width, height, items } = demo.scrollContent
    const style = { width: `${width}px`, height: `${height}px`, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', placeItems: 'center' }
    const css = Object.entries(style).map(([key, value]) => `${key.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}: ${value}`).join('; ')
    const attribute = framework === 'React' ? `style={${literal(style)}}` : `style="${css}"`
    children.push(`<div data-demo-scroll-content ${attribute}>
${indent(items.map(item => `<span>${text(item)}</span>`).join('\n'), 2)}
</div>`)
  } else if (typeof demo.child === 'string') children.push(text(demo.child))
  else if (demo.child) children.push(`<${demo.child.component} ${attributesFor(demo.child.component, demo.child.args).join(' ')} />`)
  if (!jsx) for (const [key, value] of Object.entries(demo.slots ?? {})) {
    // Vue's named slots and Svelte 5's named snippets are aliased by their public prop names.
    children.push(vue ? `<template #${key}>${text(value)}</template>` : `{#snippet ${key}()}${text(value)}{/snippet}`)
  }

  const opening = attributes.length > 2
    ? `<${name}\n${indent(attributes.join('\n'), 2)}\n`
    : `<${name}${attributes.length ? ' ' + attributes.join(' ') : ''}`
  const preview = children.length
    ? `${opening}>\n${indent(children.join('\n'), 2)}\n</${name}>`
    : `${opening}${attributes.length > 2 ? '' : ' '}/>`
  const markup = name === 'Separator' ? ['<p>Workspace details</p>', preview, '<p>Notification preferences</p>'] : [preview]
  if (demo.anchors) markup.unshift(`<div ${classAttribute}="rd-demo-anchors">\n${indent(demo.anchors.map(anchor => `<button type="button" id="${attrText(anchor.id)}" ${classAttribute}="rd-component rd-button">${text(anchor.label)}</button>`).join('\n'), 2)}\n</div>`)
  if (name === 'Label') markup.push(`<input id="${attrText(String(args[labelKey]))}" ${classAttribute}="rd-component rd-input" />`)

  const setup: string[] = []
  if (controlledProp) {
    if (framework === 'React') setup.push(`const [${controlledProp}, ${setter}] = useState(${literal(initialValue)})`)
    else if (framework === 'Solid') setup.push(`const [${controlledProp}, ${setter}] = createSignal(${literal(initialValue)})`)
    else if (vue) setup.push(`const ${controlledProp} = ref(${literal(initialValue)})`)
    else setup.push(`let ${controlledProp} = $state(${literal(initialValue)})`)
    const expression = `String(${controlledProp}${framework === 'Solid' ? '()' : ''})`
    markup.push(`<output aria-label="Current value">${vue ? `{{ ${expression} }}` : `{${expression}}`}</output>`)
  }
  if (demo.action) {
    setup.push(framework === 'React' ? 'const [controller] = useState(createToastController)' : 'const controller = createToastController()')
    setup.push(`function notify() {\n  controller.show(${indent(literal(demo.action.message), 2).trimStart()})\n}`)
    const handler = jsx ? 'onClick={notify}' : vue ? '@click="notify"' : 'onclick={notify}'
    markup.push(`<button type="button" ${classAttribute}="rd-component rd-button" ${handler}>${text(demo.action.label)}</button>`)
  }

  const importsCode = [
    `import { ${[...imports].join(', ')} } from '${packageName}/${framework.toLowerCase()}'`,
    "import 'virtual:destyler.css'",
  ]
  if (!vue) {
    const library = framework === 'React' ? 'react' : framework === 'Solid' ? 'solid-js' : 'svelte'
    if (framework === 'React' && (demo.action || controlledProp)) importsCode.unshift(declarations.length
      ? "import { useState, type ComponentProps } from 'react'" : "import { useState } from 'react'")
    else if (framework === 'Solid' && controlledProp) importsCode.unshift(declarations.length
      ? "import { createSignal, type ComponentProps } from 'solid-js'" : "import { createSignal } from 'solid-js'")
    else if (declarations.length) importsCode.unshift(`import type { ComponentProps } from '${library}'`)
  } else if (controlledProp) importsCode.unshift("import { ref } from 'vue'")
  const header = [importsCode.join('\n'), ...declarations].join('\n\n')
  let content = markup.join('\n')
  if (demo.frame) {
    const { width, height } = demo.frame
    const style = { ...(width !== undefined ? { width: `${width}px`, maxWidth: '100%' } : {}), ...(height !== undefined ? { height: `${height}px` } : {}) }
    const css = Object.entries(style).map(([key, value]) => `${key.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}: ${value}`).join('; ')
    const attribute = framework === 'React' ? `style={${literal(style)}}` : `style="${css}"`
    content = `<div ${attribute}>\n${indent(content, 2)}\n</div>`
  }
  if (jsx) {
    const result = demo.frame || markup.length === 1 ? content : `<>\n${indent(content, 2)}\n</>`
    return `${header}\n\nexport default function Example() {\n${setup.length ? indent(setup.join('\n'), 2) + '\n\n' : ''}  return (\n${indent(result, 4)}\n  )\n}\n`
  }

  const script = indent([header, ...setup].join('\n\n'), 2)
  const scriptTag = vue ? '<script setup lang="ts">' : '<script lang="ts">'
  return `${scriptTag}\n${script}\n</script>\n\n${vue ? `<template>\n${indent(content, 2)}\n</template>` : content}\n`
}
