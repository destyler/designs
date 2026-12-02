# Choosing and customizing a Ready theme

Import the stylesheet once in your Vite application's entry module:

```ts
import '@destyler/ready-prototype/theme.css'
```

No theme wrapper is required for the built-in default component appearance.
Importing the CSS is enough; it does not style the host page or publish variables
on `:root`. Each component declaration uses its default only when the inherited
`--rd-*` variable is absent. Host background, ordinary buttons and inputs remain
untouched. A component on a dark host still uses the light default unless you
choose a different theme; this does not follow the OS automatically.

For an explicit local theme, add an attribute to an existing ancestor (no new
wrapper is necessary). The same markup works with any framework (use `className`
instead of `class` in React):

```html
<section data-rd-theme="default">
  <!-- Checkbox, Select and Dialog components -->
</section>
<section data-rd-theme="midnight">
  <!-- A second independent component tree -->
</section>
```

`default` is light, rounded and sans-serif. `midnight` uses a dark green palette,
serif type, sharper corners, larger spacing and a hard shadow. Change the
ancestor's `data-rd-theme` attribute to switch style without replacing components
or resetting their state. This does not automatically persist a preference or
follow the OS color-scheme setting; that choice belongs to the application.

## Defaults and inheritance

The fallback values are used at property-consumption sites, not declared again on
`.rd-component`. This preserves inherited tokens, including a custom ancestor
without `data-rd-theme`; omitted tokens fall back individually. The tokens are
not materialized as computed custom properties on unscoped components. If your
own CSS uses `var(--rd-*)`, supply its fallback or choose an explicit theme scope.
`--rd-bg` styles an explicit theme container, not the unscoped host canvas.

A valid inherited value wins. A defined but invalid/empty value is not replaced
by `var()` fallback; validate custom CSS values. Defaults do not solve ancestor
clipping, stacking contexts, arbitrary portals or nested-overlay interactions.

## Custom style without a plugin

Keep a built-in theme as a complete base, then override only the semantic tokens
you need. Import your application stylesheet **after** `theme.css`:

```css
/* app.css */
[data-rd-theme="default"].brand-theme {
  --rd-accent: #6d28d9;
  --rd-on-accent: #ffffff;
  --rd-radius: 4px;
  --rd-font: ui-sans-serif, system-ui, sans-serif;
}
```

```html
<section data-rd-theme="default" class="brand-theme">
  <!-- Ready components -->
</section>
```

The selector includes the theme attribute and a class so it is more specific than
the built-in theme selector. An inline custom property on the themed ancestor
also overrides the base. Do not change `--rd-accent` alone without checking its
contrast against `--rd-on-accent`, surfaces and focus-ring backgrounds. These
examples are customization recipes, not a color-contrast certification.

## Minimal token contract

| Token | Purpose |
| --- | --- |
| `--rd-bg` | Theme container background |
| `--rd-surface` | Control and overlay surface |
| `--rd-text` | Main text |
| `--rd-muted` | Secondary text |
| `--rd-border` | Control and overlay borders |
| `--rd-accent` | Selected controls, action buttons and focus rings |
| `--rd-on-accent` | Text/icons on the accent color |
| `--rd-radius` | Base corner radius (CSS length) |
| `--rd-control-height` | Minimum trigger/button height (CSS length) |
| `--rd-space` | Component spacing (CSS length) |
| `--rd-shadow` | Overlay shadow |
| `--rd-font` | Font-family list; no font download is included |
| `--rd-backdrop` | Dialog backdrop color |
| `--rd-overlay-z` | Dialog backdrop stacking level (number, no units) |

A nested element with its own `data-rd-theme` starts a new complete theme. It
resets the tokens instead of inheriting a parent's custom palette. Apply a custom
class or overrides to that nested scope as well if you want the same brand there.
Ordinary descendants without a theme attribute inherit the nearest scope.

## Overlay boundary and verification limits

Select and Dialog overlays stay inline under their component's themed ancestor,
so local tokens and later theme-attribute changes reach them. There is no body
portal or theme bridge. Avoid clipped, transformed or isolated stacking ancestors;
raising `--rd-overlay-z` cannot escape clipping or another stacking context.
General nested modal stacks are not part of this pilot's supported contract.

Two themes, token definitions, DOM scope retention and generated CSS are checked
by automated tests. Actual rendering, contrast, zoom, keyboard focus visibility,
mobile layout and assistive-technology acceptance still need browser testing.

## Built-in contrast checks

The built-in palettes target at least 4.5:1 for normal text and 3:1 for meaningful
enabled-control boundaries and focus colors against both `--rd-bg` and
`--rd-surface`. `--rd-on-accent` is for `--rd-accent`, not general surfaces.
Disabled controls retain lower-opacity styling and are not tested against enabled
contrast thresholds. Error messages use ordinary text plus ARIA, not color alone.

These are static palette checks, not a guarantee about custom tokens, host
backgrounds, rendered focus visibility or complete accessibility. See the
[ratios, regression and limits](https://github.com/destyler/designs/blob/9e24d77df753e0451617b046c2e489c29322c86a/docs/ready-theme-contrast.md).


## Long Select lists

Select content has a 20rem maximum height, further limited by the positioning
primitive's `--available-height` when it is available. Before measurement, the
20rem fallback still bounds the list. Vertical overflow is scrollable and
overscroll is contained. This adds no theme-specific code or new semantic token.
It does not implement virtualization: all supplied options are still rendered.

Static CSS checks verify this constraint, and four-framework simulated keyboard
tests exercise long lists. Neither proves actual scrolling, pointer/touch use,
clipping or viewport fit. In particular, inline Select content inside Dialog's
scrollable content can still be clipped; the nested Escape tests are not evidence
that this layout is production-ready. A portal/theme bridge would require a
separate design and remains outside this slice.

## Consumer theme extension pilot

The first independent design extension is exported as a regular CSS file:

```ts
import '@destyler/ready-prototype/theme.css'
import '@destyler/ready-prototype/themes/shadcn.css'
```

Use an existing container with `data-rd-theme="shadcn"`. No Tailwind compiler,
Storybook runtime, framework-specific theme provider, global reset or extra
JavaScript is required. Switch the attribute to `default` or `midnight` to
restore the corresponding styles without mounting components again. Nested
explicit theme boundaries isolate component recipes via CSS @scope. This pilot
requires a browser supporting @scope; older browsers receive inherited tokens
but not the scoped geometry rules.

The component-level pilot covers Checkbox, Switch, Select and Dialog. Other
components currently inherit the palette and tokens only; this is not a full
Shadcn implementation or a released package. Enabled controls use a stronger
boundary color than the reference to make their state visible. No new claim of
screen-reader or cross-browser acceptance is made. Keep overlays within the
verified local component tree; body portals require a separate theme contract.
See [upstream notice](themes/SHADCN-NOTICE.md).

## Styling slots and cascade layers

For a one-off override, pass a named visual slot class, for example
`slotProps={{ trigger: { className: 'workspace-trigger' } }}` on Select. In the
normal unlayered import mode, match the specificity of the library rules or
override semantic variables. A later class selector alone may not win against
an anatomy selector. The class does not forward behavior or arbitrary DOM props.

For an application that uses layered utilities, put the **library imports** in
a lower-priority CSS layer instead of importing the same CSS again from JS:

```css
@layer ready, utilities;
@import '@destyler/ready-prototype/theme.css' layer(ready);
@import '@destyler/ready-prototype/themes/shadcn.css' layer(ready);
@layer utilities {
  .workspace-trigger { border-radius: 2px; background-color: rgb(240 228 255); }
}
```

Import this CSS entry once from the application. The shadcn import is optional.
The example deliberately prioritizes the later utility layer over the library
selectors; it does not require Tailwind itself. Preserve the ordering when
combining it with a Tailwind or another utility compilation pipeline, and don't
import unlayered copies of Ready CSS as well. The packed Vite browser fixture
`scripts/test-ready-layered-theme-browser.mjs` verifies the computed override
on all four framework adapters and a nested unmodified theme. This does not
claim unrestricted third-party bundler compatibility.
