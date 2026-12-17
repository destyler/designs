# Liquid Glass for Destyler

Opt-in WebGL2 refraction and spring optics for decorative Destyler slots.
The plugin does not replace React, Vue, Svelte, or Solid widgets, and does not
require Tailwind CSS, UnoCSS, or the upstream React UI SDK.

```ts
// destyler.config.ts
import LiquidGlass from "@destyler-ui/liquid-glass"
import shadcn from "@destyler-ui/preset-shadcn"
import { defineConfig } from "@destyler-ui/system"

export default defineConfig({
  presets: [shadcn()],
  plugins: [LiquidGlass()],
})
```

Import `virtual:destyler.css` as usual. After mounting, supply a real,
origin-clean canvas that your app draws **behind** the controls. The canvas is
an explicit source for the scene, so the plugin never screenshots the rest of
your page. Match its CSS box to the backdrop you want to refract.

```ts
import { mountLiquidGlass } from "@destyler-ui/liquid-glass"

const glass = mountLiquidGlass(group, {
  backdrop: sceneCanvas, // a canvas within group, positioned behind the controls
  targets: '[data-scope=switch][data-part=thumb], [data-scope=slider][data-part=thumb]',
})

// After repainting the backdrop pixels:
glass.refresh()
// On React/Vue/Solid/Svelte cleanup:
glass.destroy()
```

Without `targets`, only descendants marked `data-liquid-glass-target` are
enhanced. Use decorative slots rather than an entire dialog or text field.
Keep default component styles and use a backdrop with sufficient contrast.
If the source is out of bounds, unavailable, tainted, or WebGL2 fails or is
lost, the chosen slots use a CSS fallback. With reduced motion, the refraction
stays static; forced colors hides the effect. A mount reuses one GPU context
and caps the number of enhanced slots at 24. The first release scope is
native button surfaces, switch thumbs, slider thumbs and checkbox control surfaces. Upstream menu
morphing, date reels and global DOM snapshotting are not included.

The rounded-bezel refraction and analytic spring are adapted from
[bilalgursen/liquid-glass at eb79ea7](https://github.com/bilalgursen/liquid-glass/tree/eb79ea775ff7f099145a2731c4468dc756337fbf),
which credits [Glisse](https://github.com/0kzh/glisse) for the bevel model.
Both upstream MIT notices are included.
