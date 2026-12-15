# Structural audit — 2026-12-10

Reference: Element Plus 2.14.9, pinned by UPSTREAM.json. Baseline Ready commit
`db75624d694df2e04efd754e75b63c7d91ca2600`. This audit complements the
sampled visual acceptance in PARITY.md. It does not interpret a passing
comparison as proof of full upstream behavior.

## High priority

| Family   | Observed difference                                                                                                                                                                                   | Acceptance for a correction                                                                                                                                                |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tour     | Ready always uses a centered native dialog. Official anchored steps have a spotlight, arrow and step dots; actual target-to-panel distance 16px (6px mask + 10px offset).                             | Optional real target per step, centered fallback, arrow and mask movement, target clickability, narrow viewport, flip, focus restoration and cleanup.                      |
| Calendar | Ready has two arrows and disabled adjacent-month dates. Official has Previous Month / Today / Next Month, full weekday names, selectable adjacent dates, and next-month navigation updates selection. | Add explicit navigation and date-selection capabilities without silently changing behavior based on CSS preset. Match the default upstream demonstration with real clicks. |
| Progress | Ready shows the human label above the track, no visible percentage. Official line progress defaults to visible value at the right, with 5px gap and 50px text reserve.                                | Accessible label, visible correctly normalized value, indeterminate state, existing Shadcn appearance retained.                                                            |
| Select   | Empty options display text outside the trigger and open a blank 14px popup. Actual upstream opens a 42px popup with No data inside.                                                                   | Empty state within popup, meaningful accessible text, stable open/close behavior, named Empty stories.                                                                     |
| Combobox | All four frameworks show all four options during exit after Escape from a one-result filter, growing from ~56px to ~121px; empty-result surface also swaps during exit.                               | Keep the outgoing results/status visually stable through real exit animation, while preserving next-open query reset and keyboard behavior.                                |

FloatingPanel is an independent extension, but its actual tiny viewport geometry is a real defect: a CSS-capped panel at 240×280 jumps to x=-40 on ArrowRight and at 320×180 to y=-36 on ArrowDown. Synchronize real panel dimensions with Kit geometry and verify close/focus.

## First correction batch

Progress: 64 official paired geometry and text cases passed. Select: 16 native popup and keyboard cases passed; 16 existing i18n/SSR tests also passed. Combobox: 24 real animated exit groups with 443 visible closed frames passed, including 239 intermediate opacity frames; filtered panels held 56px and empty panels held 43px throughout exit. FloatingPanel: 24 actual tiny-window, drag, resize and focus scenarios passed. All four adapters passed type checks. Production CI is tracked separately. Calendar remains open. Tour is a separate correction batch: the extended real Storybook matrix passed 16/16 anchored and centered groups (four frameworks × two themes × two viewport widths), including moving targets, spotlight gap, dots, click-through, mixed modal focus trap, missing target fallback, actual exit animation and cleanup. Eight Shadcn anchored/centered smoke groups, eight existing real Storybook overlay groups and four existing native Tour regressions also passed.

## Other observed default or policy differences

| Family                | Observation                                                                                                                                       | Disposition                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Tree                  | Ready branch-label click does not toggle expansion; upstream default does. Existing reference harness forced upstream `expandOnClickNode: false`. | Explicit expansion policy and real default scenarios; do not treat the customized fixture as official default. |
| Menu / NavigationMenu | Ready uses click only; actual official default opens on hover. Ready NavigationMenu requires caller update to active link after a click.          | Explicit trigger and selection modes rather than preset-dependent JS semantics.                                |
| Pagination            | Ready's static ellipsis cannot jump; official focusable quick-next jumps from 3 to 8.                                                             | Interactive jump controls, accessible keys, and responsive behavior.                                           |
| NumberInput           | 850ms increment hold takes 2→10 in Ready and 2→5 in upstream; Kit uses 300ms/50ms repeat vs official 600ms/100ms.                                 | Coordinate repeat configuration with Kit/Core, not a CSS workaround.                                           |
| Combobox              | Official opens on focus by default; Ready input focus/click remains closed.                                                                       | Explicit focus/open policy; verify typing, selection and Escape.                                               |
| OTPInput              | Editing a filled second cell writes there in Ready, while official sends typing to first empty cell.                                              | Document or expose edit policy; do not assume one is universally correct.                                      |
| Toast                 | Three 84px notifications with 16px gaps fit in a 360px landscape viewport, but Ready's fixed max-height threshold compacts them.                  | Base fallback on actual stack space; test tall and variable-height notifications.                              |
| Popover               | Ready always renders Close and requires title. Official default does not.                                                                         | Optional title/close, placement and width, preserving existing accessible defaults.                            |
| ScrollArea            | Ready defaults vertical; upstream supports both axes. Ready already exposes both.                                                                 | Add horizontal/both native stories, verify actual scrolling.                                                   |
| AvatarGroup           | Upstream has optional tooltip for collapsed avatars; Ready currently static +N.                                                                   | Optional capability, not a broken default.                                                                     |

## Second correction batch: behavior is a component API

The style preset is not allowed to switch a framework adapter's behavior. The
following are explicit opt-in capabilities, so existing click/browse defaults
continue to work with both presets. The Storybook named scenarios exercise each
new public prop in its native framework rather than substituting an upstream
component.

- Calendar: `navigationMode="select"` selects the target month's first available
  date, enables selectable outside days by default, and exposes Previous Month,
  Today and Next Month with localized labels. The default remains browse-only;
  `allowOutsideDays` can override the selection policy. Controlled rejection
  does not change the displayed month. Date-only UTC and disabled date/range
  constraints remain intentional differences from upstream local-day semantics.
- Pagination: `pagerCount` (odd 5–21) adds the upstream numeric window and native
  interactive quick-jump controls (offset pagerCount−2), focus when a jump
  disappears, the pinned SVG glyphs and disabled state. Omission retains the
  compact static ellipses. At 320px 11 controls fit without reducing the 24px hit
  target; at very narrow widths they wrap instead of overflowing.
- Tree: `expandOnClickNode` opts into row-click disclosure plus selection.
  Disabled nodes remain entirely noninteractive by Ready contract, an intentional
  difference from upstream disabled-checkbox semantics.
- Menu and NavigationMenu: `triggerMode="hover"` uses the respective 150ms and
  300ms pointer delays; cancellation, panel-gap traversal, click/touch and
  keyboard focus are verified. NavigationMenu also supports optional
  `activeId`/`defaultActiveId` selection ownership while preserving native href
  navigation. Passive hover does not steal ambient focus, deliberately preserving
  keyboard accessibility even when the upstream dropdown may focus an item.
- Toast: the Element Plus preset now measures intrinsic stack height; fitting
  notices retain 84px reference-height cards, 16px gaps, and normal motion.
  True overflow uses a scrollable container with a visible thin native scrollbar,
  preserving close controls, widths and right inset. Long text and resize are
  measured, not approximated by a viewport-height breakpoint. The Shadcn
  compact-stack behavior remains unchanged.
- Popover: optional heading and `showClose=false` allow the ordinary content-only
  surface without compromising the dialog accessible name, Escape, outside
  dismissal or focus restoration. The prior titled/close-button form is still
  supported. Width/placement and other optional upstream capabilities are still
  separate backlog.

## Third correction batch: focus, overflow, input, and placement

- Combobox: `openOnFocus` is explicit opt-in for the selection-only local-options
  component; the original default remains unchanged. Fresh input focus opens
  all options, but internal focus restoration after clear/close does not reopen
  it. `readOnly` and disabled suppress interaction. The real 40-case matrix
  covers four frameworks and both presets, including Escape/selection, click,
  Tab, clear, and filtering. The prior 24-group filtered exit motion still passes.
  This is not a free-text asynchronous Autocomplete.
- AvatarGroup: optional `showOverflowTooltip` shows all hidden avatars in a
  positioned hover/focus/touch tooltip. The ordinary static +N remains the
  default. Actual reference and local interaction tests check geometry, theme,
  keyboard Escape and touch.
- OTPInput: optional `entryMode: 'first-empty'` redirects valid insertion to
  an earlier empty slot; positional editing remains default. Existing filled
  cells are not automatically redirected when there is no earlier gap.
  Controlled veto, paste, invalid input and composition are exercised.
- Popover: `placement` requests a preferred side/alignment (collision-aware),
  and `width` specifies a positive finite pixel size constrained to available
  viewport space. The 72-case real browser matrix covers both presets,
  framework variants, custom width, preferred top, narrow width, and existing
  Escape/content-only behavior.
- ScrollArea: horizontal and dual-axis stories use real 400px content in a
  200px consumer viewport. Previously Core 0.3.7 moved only 190 of 200px at
  the physical thumb endpoint and could leave direct-child resize or
  transform overflow stale. Released Kit 0.0.10 / Core 0.3.8 is now locked
  in this candidate. The strict real Storybook gate (48 result groups,
  four frameworks, light/dark, 360/900px width, Chromium 156) reports zero
  dependency gaps: both thumb endpoints reach 200px and overflow refresh
  passes. Track-click semantics and deep nested/RTL cases remain distinct.
- NumberInput: Kit 0.0.10 / Core 0.3.8 provide native spin policy controls,
  repair the previous controlled-boundary guard and stop on release/cancel.
  Ready exposes `spinOnPress`, `spinDelay`, `spinInterval` and
  `stopSpinOnPointerLeave` in each framework. The explicit Long Press
  story uses 600/100ms and false for leave, independently of visual preset;
  omitted props retain 300/50ms and stop on leave. Real trusted Chromium
  mouse tests passed 32/32 across four frameworks and both presets:
  measured first repeats at 711–731ms for the opt-in story and 355–384ms
  for the default, with release/leave, controlled ownership and single-step
  behavior covered. No framework-local timer or CSS behavioral workaround.
  Full cross-engine parity of this new test is not claimed.

## Evidence and limits

- Direct rendered comparison: Tour, Calendar, Progress, Select empty, Tree,
  Pagination, Menu and NavigationMenu. Combobox filtered/empty exit and
  NumberInput repeat were exercised through all four real Storybook adapters.
- Dialog close and focus restoration worked in desktop, narrow and landscape
  samples. The ordinary Select selection/disabled option baseline also worked.
- Independent extensions must not be presented as exact official equivalents.
  Optional upstream APIs (avatar shape, divider title, multi-panel splitter,
  notification severity or persistent duration) are capability backlog, not
  evidence that every default visual is wrong.
- These are sampled observations at the baseline, not a declaration that
  unlisted components or all possible states have been certified. Exact fixes
  require real browser regression tests and separate production CI evidence.

## Composition and custom-recipe migration

- Tooltip and AvatarGroup use explicit Escape ownership: when several tooltip
  surfaces are visible, the keyboard-focused trigger wins, then active
  pointer/tap sources, then recently opened surfaces. A tooltip outside the
  topmost native dismissable layer must not consume that layer's Escape.
  Within the active layer, a tooltip dismisses before its containing Dialog or
  Popover. This is an intentional accessible interaction policy; the pinned
  Element Plus 2.14.9 hover/focus tooltip does not promise the same Escape
  behavior. The composition Storybook uses actual Ready components and both
  presets so the behavior is not a visual-preset rule.
- The System recognizes the previous complete anatomy of the nine changed
  Ready recipes only when extending a complete current recipe. Current
  slots and inherited styles remain intact. Arbitrary incomplete, duplicate
  and unknown slots still fail. Prefer a partial override without `slots`;
  see the System README for migration boundaries.
- NumberInput's controlled-boundary examples record native change requests
  and preserve the value supplied by the consumer. The test checks both
  max/decrement and min/increment, repeat cadence and release rather than
  inferring valid requests from an unchanged input. NumberInput and ScrollArea
  now run the strict desktop suites on all three pinned browser engines.
  Touch emulation capability and visibility are reported separately; a trusted
  tap does not establish physical-device touch-drag parity.
- Packed Solid JSX previously retained shorthand refs but lost guarded mount
  policies during bundling. Tooltip, AvatarGroup overflow, Clipboard and
  FloatingPanel now assign the DOM ref explicitly. The named UI consumer
  browser gate exercises the actual packed exports (including an AvatarGroup
  subpath), verifies composed Escape, clipboard write, narrow-window panel
  sizing and native focus restoration under both presets. Source-only
  Storybook tests cannot establish this package boundary on their own.
