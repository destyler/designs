# Base Nova extension design

Destyler is not a copy of shadcn's component inventory. The following 13
families have no direct counterpart in the pinned Base Nova source. Their
recipes intentionally reuse its design vocabulary (surface, typography,
control density, border radius, state feedback, and accessible focus rings),
while the structure and behavior remain native Destyler Kit contracts.

The table describes the current public API and independent acceptance
criteria, not a promise that arbitrary props are shared across every family.
Use each framework's component-local `types.ts` for the exact interface.

| Extension | Design vocabulary | Independent acceptance |
| --- | --- | --- |
| Clipboard | Input + primary button; subdued status | Actual clipboard success/failure, read-only/selectable text, empty value disabled |
| ColorPicker | Square trigger + popup, color plane and hue/alpha channels | Draft, confirmation, cancellation, clear, controlled value and disabled selection |
| Dynamic | Input group + compact chip badges | Tag limits, addition/removal, rejection feedback, keyboard navigation; initial tags are not a controlled prop |
| Edit | Input + outline/primary actions | Edit/commit/cancel, focus return, IME and max length; default value is initial-only |
| FileUpload | Primary picker + flat outline remove action | Accepted/rejected selection, limits and removal; this is a client file picker, not a server uploader |
| FloatingPanel | Popover surface + outline Close | Open/close, keyboard and pointer movement, focus return and viewport boundaries |
| NumberInput | Input group with one outer border | Decimal string, range/step, native keyboard, required/read-only/disabled and invalid state; error ring before and during focus |
| QRCode | Theme-neutral white scanning surface | Numeric pixel size (96–512), contrast, square geometry, narrow container; encoded SVG pattern tested separately |
| Signature | Bordered drawing surface + outline Clear | Pointer drawing and clear, disabled state, SVG path callback; no implied raster/form exporter |
| Steps | Numbered list, current indicator + outline/primary actions | Previous/Next/Finish, completion and controlled step |
| Timer | Tabular numeric display + primary/outline actions | Start/pause/resume/reset; no claim of an arbitrary countdown API |
| Tour | Centered dialog surface + flat outline/primary actions | Text-only fixed steps, Next/Back, finish/dismiss; no target-anchor positioning contract |
| Tree | Collapsible hierarchy with muted selection | Expansion, single selection, disabled nodes and keyboard navigation |

## Reproduce the independent visual audit

After building System and the preset, with Playwright Chromium installed:

```sh
npm run build:system
node scripts/test-shadcn-extension-design.ts
```

The audit mounts the actual React, Vue, Solid and Svelte adapters directly
rather than the Storybook web-component host. It measures visible component
geometry, checks for horizontal overflow at 360 and 900 CSS pixels in light
and dark mode, and exercises all three semantic densities. QRCode instead
uses numeric 96, 176 and 512 CSS pixel samples. The actual 28/32/36px control
heights are checked where the density contract applies; same-state root and
control dimensions, colors, radii and disabled state are compared across
all four adapters. The medium-density pages
exercise a representative actual user action for each interactive family
while every density verifies the invalid NumberInput border. It writes full-page screenshots,
interaction screenshots, measured geometry and failures to
`artifacts/shadcn-extension-design/`.

This is **not** an upstream pixel-parity comparison. Component-local behavioral
tests remain necessary for boundary conditions, controlled state, native input
semantics, file rejection, QR encoding and pattern verification, signature paths, timer timing
and focus/keyboard edge cases. The Chromium samples do not establish
cross-browser parity or the correctness of arbitrary consumer layout overrides.
