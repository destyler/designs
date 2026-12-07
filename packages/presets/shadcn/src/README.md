# Preset source layout

Each public component owns its complete style recipe in
`components/<family>/recipe.ts`. Its `index.ts` exposes only the internal
recipe to preset assembly. There is a single style, not a base recipe plus
an alternate visual patch.

`components/index.ts` registers recipes in stable CSS cascade order.
`tokens.ts` defines design tokens; `theme.ts` defines global configuration.
`shared/glyph.ts` contains reusable icon geometry. The public `index.ts`
only creates the preset. Consumer customization is through System tokens,
conditions, and recipe overrides.
