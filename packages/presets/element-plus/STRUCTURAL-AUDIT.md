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
