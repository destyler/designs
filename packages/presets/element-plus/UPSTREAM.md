# Element Plus reference

Independent preset for the Ready anatomy, based on Element Plus Theme Chalk 2.14.9 (tag ebb4e4e2e12be6dc75c6c5d1b6865df94310b743). See [Theme Chalk](https://github.com/element-plus/element-plus/tree/2.14.9/packages/theme-chalk/src). The npm archive integrity and exact compiled CSS source hashes are recorded in UPSTREAM.json. The consumer does not install Element Plus, Vue, Sass, or Shadcn to apply this preset. Shared colors, light/dark modes and size tokens remain configurable through System.

Components without a direct counterpart adapt corresponding Element Plus design patterns. A source mapping is not a claim of pixel equivalence; behavior and accessibility remain native Destyler Kit.

## Verification

- All 46 Ready component families have independent recipes and use System-generated styles only.
- The actual Element Plus UMD bundle is verified against the recorded npm integrity. The isolated browser comparison exercises Avatar, Checkbox, Switch, Field, Select, RadioGroup, Slider, Progress and Tabs in light/dark, with checked, focus, open/selected and small/large states (48 measured groups).
- The four-framework browser catalog separately exercises each of the 46 native families. See [PARITY.md](PARITY.md) for the component map and extended actual-render, state and motion acceptance suites. These are sampled acceptance checks, not exhaustive pixel parity, and native Kit semantics and interaction details may differ (notification stack behavior, selected-item positioning, native labels and extensions).

Reproduce with `npm run build:system`, `node scripts/test-system-catalog-browser.ts --preset=element-plus` and `node scripts/test-element-plus-reference.ts`. Storybook has a Design preset selector to switch between independent styles.
