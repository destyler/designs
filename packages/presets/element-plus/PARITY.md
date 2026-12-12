# Element Plus visual acceptance

Reference: genuine Element Plus 2.14.9 npm archive pinned by `UPSTREAM.json`.
The tests render the official Vue components alongside the real Ready catalog,
rather than comparing two authored CSS mocks. The separate real Storybook
checks exercise the same built Canvas and Docs entries users review in previews.

## What counts as evidence

- The reference and Ready use matching content, state, size, viewport and color
  scheme wherever their public APIs permit it.
- Compare actual client rectangles, text sizes, colors, borders, padding, focus,
  selected and disabled states. Save screenshots and measured results.
- For animated controls, record intermediate visible frames and final state
  (including close), not merely the existence of a CSS keyframe.
- React, Vue, Svelte and Solid use their native components; the catalog evidence
  also reports cross-framework geometry differences.
- Source-mapped behavior is not a promise that the Kit API, DOM or all possible
  states are identical. Extensions with no direct official component are judged
  on the same design vocabulary and native behavior, not fabricated upstream parity.

## Source map

| Ready family        | Reference or independent design basis                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------------------------------------- |
| AspectRatio         | Independent layout utility                                                                                            |
| Autocomplete        | Free text and asynchronous suggestions; no runtime Element Plus dependency                                            |
| Avatar, AvatarGroup | Avatar, AvatarGroup                                                                                                   |
| Breadcrumbs         | Breadcrumb, BreadcrumbItem                                                                                            |
| Calendar            | Calendar and date-picker day-cell treatments                                                                          |
| Carousel            | Carousel, CarouselItem                                                                                                |
| Checkbox            | Checkbox                                                                                                              |
| Clipboard           | Independent icon/control treatment                                                                                    |
| Collapse            | Collapse, CollapseItem and collapse transition                                                                        |
| Collapsible         | Independent single disclosure; Collapse styling                                                                       |
| ColorPicker         | ColorPicker / ColorPickerPanel popup, saturation-brightness plane, vertical hue, optional alpha, predefine and footer |
| Combobox            | Selection-only; Autocomplete style reference                                                                          |
| Dialog              | Dialog, Overlay                                                                                                       |
| Dynamic             | InputTag                                                                                                              |
| Edit                | Independent inline editing; Input / Button                                                                            |
| Field               | Input, FormItem                                                                                                       |
| Fieldset, Label     | FormItem; independent semantic wrappers                                                                               |
| FileUpload          | Upload list                                                                                                           |
| FloatingPanel       | Independent floating surface; Dialog / Popover                                                                        |
| HoverCard           | Independent hover surface; Popover                                                                                    |
| Menu                | Dropdown, DropdownItem                                                                                                |
| NavigationMenu      | Menu, SubMenu                                                                                                         |
| NumberInput         | InputNumber                                                                                                           |
| OTPInput            | InputOTP                                                                                                              |
| Pagination          | Pagination                                                                                                            |
| Popover             | Popover, Popper                                                                                                       |
| Progress            | Progress                                                                                                              |
| QRCode              | Independent QR canvas/frame                                                                                           |
| RadioGroup          | Radio, RadioGroup                                                                                                     |
| ScrollArea          | Scrollbar                                                                                                             |
| Select              | Select, Option, SelectDropdown                                                                                        |
| Separator           | Divider                                                                                                               |
| Signature           | Independent signature canvas                                                                                          |
| Slider              | Slider                                                                                                                |
| Splitter            | Splitter                                                                                                              |
| Steps               | Steps, Step                                                                                                           |
| Switch              | Switch                                                                                                                |
| Tabs                | Tabs, TabPane                                                                                                         |
| Timer               | Independent timer controls; Statistic                                                                                 |
| Toast               | Notification visuals; Ready has its own stacking model                                                                |
| Toggle              | CheckTag                                                                                                              |
| ToggleGroup         | Segmented visuals; Ready supports multi-select                                                                        |
| Tooltip             | Tooltip, Popper                                                                                                       |
| Tour                | Tour anchored/centered steps, spotlight, arrow and indicators                                                         |
| Tree                | Tree, TreeNode                                                                                                        |

## Reproduction and evidence

Run the preset build, then the catalog browser test, then the reference suites.
The catalog's generated stylesheet is the only style source for Ready.

```sh
npm run build:system
node scripts/test-system-catalog-browser.ts --preset=element-plus
node scripts/test-element-plus-reference.ts
node scripts/test-element-plus-forms-reference.ts
node scripts/test-element-plus-collections-reference.ts
node scripts/test-element-plus-tabs-motion.ts
node scripts/test-element-plus-display-reference.ts
node scripts/test-element-plus-overlays-reference.ts
node scripts/test-element-plus-extensions-reference.ts
node scripts/test-element-plus-catalog-evidence.ts
node scripts/test-element-plus-long-content.ts
```

The individual suites retain their case-by-case evidence, including clearly
identified differences. Read the JSON reports alongside the screenshots; a
passing sampled assertion is not exhaustive certification for a component.

## Actual Storybook acceptance

The production Storybook build is also tested independently of the catalog
fixtures. These tests exercise pointer and keyboard events, light and dark
presets, small viewports, visible intermediate animation frames, disabled
states, popup geometry and the user-facing Docs nested iframe preset relay.

```sh
npm run build:storybook
npm run test:storybook
node scripts/test-storybook-element-plus-forms.ts
node scripts/test-element-plus-storybook-collections.ts
node scripts/test-element-plus-storybook-overlays.ts
node scripts/test-element-plus-storybook-display.ts
node scripts/test-element-plus-storybook-extensions.ts
node scripts/test-element-plus-file-upload-motion.ts
node scripts/test-element-plus-storybook-form-edges.ts
node scripts/test-element-plus-storybook-pagination-sizes.ts
node scripts/test-element-plus-storybook-collection-densities.ts
node scripts/test-element-plus-storybook-overlay-edges.ts
node scripts/test-element-plus-storybook-progress-reference.ts
node scripts/test-storybook-select-empty.ts
node scripts/test-element-plus-combobox-exit.ts
node scripts/test-element-plus-floating-panel-geometry.ts --route
node scripts/test-ready-tour-anchored-browser.ts
node scripts/test-storybook-calendar-navigation.ts
node scripts/test-storybook-carousel-motion.ts
node scripts/test-storybook-autocomplete.ts
node scripts/test-element-plus-storybook-pager-tree-reference.ts
node scripts/test-element-plus-menu-behavior.ts
node scripts/test-ready-toast-intrinsic-browser.ts
node scripts/test-storybook-combobox-focus.ts
node scripts/test-element-plus-avatar-otp-behavior.ts
node scripts/test-storybook-number-input-spin.ts
node scripts/test-element-plus-storybook-scrollarea-axes.ts --require-endpoints --require-overflow-refresh
node scripts/test-storybook-tooltip-composition.ts
node scripts/test-element-plus-storybook-scenarios.ts
node scripts/test-storybook-cross-browser.ts --browser=chromium
node scripts/test-storybook-cross-browser.ts --browser=firefox
node scripts/test-storybook-cross-browser.ts --browser=webkit
node scripts/test-storybook-number-input-spin.ts --browser=firefox
node scripts/test-storybook-number-input-spin.ts --browser=webkit
node scripts/test-element-plus-storybook-scrollarea-axes.ts --browser=firefox --require-endpoints --require-overflow-refresh
node scripts/test-element-plus-storybook-scrollarea-axes.ts --browser=webkit --require-endpoints --require-overflow-refresh
node scripts/test-storybook-tooltip-composition.ts --browser=firefox
node scripts/test-storybook-tooltip-composition.ts --browser=webkit
```

The browser matrix uses the pinned Playwright browser engines (Chromium 156,
Firefox 157 and WebKit 27.2). Recipe styles use CSS @scope; older engines
without this feature are not covered by the matrix. The long-content suite
uses real Ready adapters, generated CSS and valid consumer strings at 320px,
including opened popups. It checks document width rather than hiding global
overflow; long single-line Select and Tabs text is truncated visually while
the accessible labels remain unchanged.

## Default Storybook examples

Calendar's default example supplies `navigationMode="select"` and Tree's
supplies `expandOnClickNode`. The code shown in Docs contains the same props.
Changing visual presets alone never changes either component's behavior;
the Browse Only and Arrow Only examples show the unconfigured defaults.

## Known anatomy differences to review

See [Structural audit](STRUCTURAL-AUDIT.md) for the subsequent direct reference
comparison, behavioral gaps and acceptance requirements.

- Popover and Tooltip use native Kit Arrow and ArrowTip with the official 12px
  gap. Select, Autocomplete and Menu use preset positioner geometry and
  placement-aware arrows; Kit remains responsible for collision detection.
- Tabs: active indicator uses Kit geometry; wrapped rows and custom trigger content
  require separate acceptance from the upstream single-row layout. Tree, Tabs, NavigationMenu, Calendar
  and Collapse retain the upstream default density; their small and large
  density variants are Destyler extensions, rather than official upstream sizes.
  Row/header heights are Tree 24/26/32px, Tabs 32/40/48px,
  NavigationMenu 48/60/72px, Calendar cells 48/85/100px and Collapse
  triggers 40/48/56px. Standalone Label uses 12/14/16px text while retaining
  the upstream default form-label typography.
- Pagination: Ready offers labeled previous / next controls, distinct from the
  official icon-only variant. On narrow containers, control widths shrink
  without changing their semantic height. The strict responsive matrix verifies
  a single row at 320px and above; at 240px the navigation wraps without
  document overflow rather than clipping controls.
- Tour: Ready accepts optional selector/resolver targets and preferred placement; a missing target at launch falls back to centered text. The highlighted target remains interactive in anchored steps. The existing no-target native dialog remains supported; step progress also retains accessible text. A target that disappears during a run is dismissed by the Kit not-found lifecycle. Anchored overlays stay within recipe scope, so transformed or clipping ancestor containers are not yet an official parity guarantee.
- Toast uses the official spacing when the intrinsic notification stack fits.
  If the stack exceeds the available viewport height, Ready retains all cards
  and close controls in a scrollable region (an intentional accessibility
  extension). Shadcn retains its separate compact fallback.
- FileUpload uses a CSS opt-in exit duration; the native file selection changes
  immediately, while an inert visual row completes the official 500ms leave motion.
  Unstyled and Shadcn consumers keep synchronous removal.
- Carousel keeps Kit native scrolling and no wrapping by default. Set
  `loop` and `motion="slide"` for a 400ms directed transform and wraparound,
  as in the Looping Transition story. Reduced motion switches immediately.
  This example does not autoplay or reproduce Element Plus card mode.
- Autocomplete accepts free text and requests suggestions with
  `getSuggestions(query, signal)`. It opens suggestions on focus by default,
  debounces 300ms, and ignores stale results. Combobox is still selection-only.
- InputTag and Segmented: the Ready API has different controls or selection semantics.
- ColorPicker has draft/confirm/clear/cancel semantics and the official panel geometry at desktop widths. Below 342px it contracts to the viewport; Ready uses canonical uppercase hex (eight digits with showAlpha), not every Element Plus color format.

- Progress line mode displays the normalized percentage beside the track (5px gap and 50px value area). Ready's required label stays accessible; null progress omits both percentage and aria-valuenow. Shadcn preserves its original visible label and layout. Non-line/status/striped progress are not claimed as upstream-equivalent.
