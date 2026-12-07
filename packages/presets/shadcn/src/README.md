# Preset source layout

Each public component owns its style recipe in `components/<family>/recipe.ts`.
If it needs a Base Nova adjustment, `components/<family>/nova.ts` contains that
adjustment beside the New York baseline. The component's `index.ts` exposes
only its internal recipe and optional Nova patch to the preset assembly.

`components/index.ts` registers the families in stable CSS cascade order.
Nova receives only the local recipe, not the entire component registry.
Shared styles and helpers in `shared/` express reusable primitives
(button surfaces, focus rings, field sizing, and glyphs), never a second
registry of component-specific recipes.

`theme.ts` contains global theme configuration, `tokens.ts` the Zinc color
tokens, and `nova.ts` the Nova token changes and common hover-media handling.
The public `index.ts` only selects and composes a preset; the consumer API,
System-generated CSS and CSS engine integrations remain unchanged.
