# Liquid Glass

A framework-independent preset for all 47 Destyler Ready components. It uses
System tokens and slot recipes for translucent controls and floating panels,
with light, dark, forced-colors and reduced-transparency treatments. It does
not require WebGL or another visual preset.

```ts
// destyler.config.ts
import { defineConfig } from "@destyler-ui/system"
import LiquidGlass from "@destyler-ui/preset-liquid-glass"

export default defineConfig({ presets: [LiquidGlass()] })
```

Use the System bundler integration and import `virtual:destyler.css` from
your application entry point. Color mode uses `data-rd-theme="dark"`.
The opt-in WebGL demos are independent of this preset.
