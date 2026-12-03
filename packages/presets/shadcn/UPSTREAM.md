# Upstream New York v4 reference

The visual reference is [shadcn/ui at 4aaea19](https://github.com/shadcn-ui/ui/tree/4aaea19d9cff3e0908e12a8c1d504b8c5ec34610/apps/v4/registry/new-york-v4/ui).
The [Zinc theme source](https://github.com/shadcn-ui/ui/blob/4aaea19d9cff3e0908e12a8c1d504b8c5ec34610/apps/v4/registry/themes.ts) supplies the light and dark OKLCH values in `src/tokens.ts`. The MIT notice is retained in `SHADCN-NOTICE.md`.

## Source-to-recipe correspondence

| Upstream source | Destyler recipe |
| --- | --- |
| select.tsx | Select |
| checkbox.tsx, switch.tsx, radio-group.tsx | Checkbox, Switch, RadioGroup |
| dialog.tsx, button.tsx | Dialog and reusable action controls |
| tabs.tsx, accordion.tsx, collapsible.tsx | Tabs, Collapse, Collapsible |
| input.tsx, input-group.tsx, input-otp.tsx, field.tsx, label.tsx | form surfaces, NumberInput, Combobox, OTPInput, Field, Fieldset, Label |
| combobox.tsx, command.tsx, dropdown-menu.tsx | Combobox and Menu |
| avatar.tsx, aspect-ratio.tsx, breadcrumb.tsx, calendar.tsx, carousel.tsx | Avatar, AspectRatio, Breadcrumbs, Calendar, Carousel |
| navigation-menu.tsx, pagination.tsx | NavigationMenu and Pagination |
| popover.tsx, hover-card.tsx, tooltip.tsx, sonner.tsx | Popover, HoverCard, Tooltip, Toast |
| progress.tsx, slider.tsx, separator.tsx, resizable.tsx, scroll-area.tsx | Progress, Slider, Separator, Splitter and ScrollArea |
| toggle.tsx, toggle-group.tsx | Toggle and ToggleGroup |

The source determines visual decisions, not the public framework API. Recipes
translate Tailwind utilities to System declarations and Kit anatomy. The React
source itself, Radix-specific DOM, and Tailwind runtime are not bundled.
Examples include the source's 32/36/40px control scale, 8px medium radius,
16px switch thumb, 512px dialog, translucent ring and separate dark input
and popover surfaces. The ready API still supports labels, descriptions,
validation, semantic sizes and native refs; custom size/variant extensions,
scope/portal positioning and accessible hit areas are explicit adaptations. Dialog retains its close label as the accessible name of the source-style cross icon, with a larger invisible hit area. High contrast preferences keep a visible system-color focus outline.
Destyler-only components such as Signature, Timer, QRCode, Steps and related
controls have no one-to-one New York equivalent; they reuse design tokens and
the closest source-derived visual patterns rather than claiming exact parity.
