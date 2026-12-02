# Ready component API: product contract pilot

The product is a usable multi-framework component library, not Storybook.
This document records a first internal API refactor. No public breaking change,
generic factory, theme plugin registration or release is implied.

## Upstream architectural reference

Chakra UI's React implementation separates Ark's headless behavior from a
styled component layer. Its checkbox creates a slot recipe context; root
wrappers resolve inherited and supplied props, consume the recipe's variant
keys, and pass each slot's style to the corresponding primitive. The styled
factory distinguishes forwarded attributes, variant keys, style keys and native
element props. This is useful as a design reference, not a React/Emotion runtime
to import into a four-framework package.

Reference files (upstream main, reviewed 2026-11-29):

- [Checkbox implementation](https://github.com/chakra-ui/chakra-ui/blob/main/packages/react/src/components/checkbox/checkbox.tsx)
- [Slot recipe context](https://github.com/chakra-ui/chakra-ui/blob/main/packages/react/src/styled-system/create-slot-recipe-context.tsx)
- [Prop resolution](https://github.com/chakra-ui/chakra-ui/blob/main/packages/react/src/styled-system/use-resolved-props.ts)
- [Styled factory](https://github.com/chakra-ui/chakra-ui/blob/main/packages/react/src/styled-system/factory.tsx)

## Ready arrangement

- Core/UI own state-machine behavior and native primitive anatomy.
- The public Ready contract describes ready-to-use component props, with native
  events/slots per framework. React and Solid use callbacks, Vue uses
  model updates and component events, Svelte uses callbacks/snippets.
- Pure shared resolvers accept typed inputs and snapshots, and return explicit
  behavior props, accessibility references and presentation metadata. They
  have no framework dependencies, don't create IDs, schedule updates or
  forward unknown keys. A framework adapter owns those lifecycle and DOM
  concerns. This preserves SSR and native form semantics.
- Theme recipes are separate, paired to stable primitive slots. A future
  explicit variant resolver can validate allowed variants and emit data
  attributes; theme choices must not enter state-machine props or native DOM
  unintentionally. Avoid inventing a generic style-prop engine until actual
  use cases justify one.

## Pilot

Checkbox and Select now share field prop resolution, inherited description-ID
merging, required/invalid intent and Select's requested-versus-visible value
normalization. Switch's existing description helper delegates to the same field
resolver; React Switch explicitly forwards supported behavior props rather
than a catch-all object. Vue and Svelte Checkbox, Select and Dialog derive
their input types from the same shared contract instead of rewriting them.
Native state/local lifecycle and framework event conventions remain unchanged.

Next: audit controlled/default/empty behavior, option identity, form validity,
ARIA/ref/slot escape hatches and variant needs component by component. Do not
expose a generic native-prop passthrough without a per-slot ownership
contract. Verify representative closed and slotted components in all four
frameworks before generalizing, then extend across the component catalog.

## Current product API gaps to resolve before a stable release

| Contract | Current Checkbox / Select / Dialog / Switch | Next decision |
| --- | --- | --- |
| Initial uncontrolled value | All four pilot components accept mount-time defaults; controlled values take precedence. | Packed browser tests cover changed default props, pending default keys and controlled false/empty precedence and veto; SSR/hydration covers both controlled and default modes. Never use a prop change to reset persistent state implicitly. |
| Consumer event | Scalar callbacks for JSX/Svelte and native Vue model updates; primitive events stay internal. | Specify when each event reports proposal versus committed state and retain framework idioms. |
| Native attributes and refs | Checkbox, Switch, Select and Dialog expose a shared explicit outer-wrapper contract; primitive attributes remain owned by the primitive. | Native inputRef (Checkbox, Switch) and triggerRef (Select, Dialog) expose the actual focusable native controls separately; do not treat wrapper refs as focus refs. |
| Custom composition | Simple text props and Dialog body content; arbitrary trigger/label/control replacements are not guaranteed. | Keep closed convenience components, and establish a documented slot/compound escape hatch where consumers actually need it. |
| Design variants | Four pilot families have scoped size recipes; md preserves each theme. Other variants and families are not yet covered. | Expand recipes to other components with concrete consumer needs; avoid inventing unsupported variant axes. |

This matrix is a product roadmap, not a claim these gaps have been implemented.
The current pure helper never emits unknown input keys, but Vue's automatic
root attribute inheritance is independent and must be considered explicitly in
a future native-prop policy. Do not claim cross-framework passthrough parity yet.

Checkbox and Select use the primitive mount baseline for native form reset; the
Ready state initializes from defaultChecked/defaultValue once. Dialog initializes
from defaultOpen once. Explicit controlled false or an empty string wins over the
default; default props are not dynamic state controls.

### Explicit wrapper access (four-family pilot)

The component's own wrapper is distinct from the primitive root, native
form input and trigger. Each pilot accepts:

```ts
rootProps: {
  id: 'preferences-consent',
  className: 'settings-field',
  title: 'Preference',
  data: { testid: 'consent', compact: true }
}
rootRef: (element: HTMLDivElement | null) => { /* store wrapper only */ }
```

The pure router merges the required `rd-component` class with the consumer
class, emits id/title and scalar `data-*` attributes, and ignores arbitrary
properties, reserved scope/part/state/`rd-*` metadata and invalid data names.
It never changes primitive IDs, roles, ARIA, behavior props or event handlers.
The four adapters call the wrapper callback after commit and dispose it with
null at callback replacement or unmount. Do not focus a wrapper expecting
the keyboard interaction of the actual input or trigger. SSR renders the
attributes without running the callback. Vue's existing top-level native
attribute fallthrough remains compatible but is not a portable API; use the
explicit wrapper contract for cross-framework code.

### Native focus access (four-family pilot)

Checkbox and Switch expose `inputRef: (element: HTMLInputElement | null) => void`
for their native checkbox input. Select and Dialog expose
`triggerRef: (element: HTMLButtonElement | null) => void` for their visible
button, not the hidden Select form element. Native focus, keyboard handling and
form submission still belong to the primitive. The adapter locates its own
always-mounted native control after commit, excludes nested Ready wrappers,
and calls the old callback with null on replacement/unmount. It does not
replace the primitive's ref, event handler or IDs. SSR never invokes these
callbacks. Other families do not yet advertise a native ref.

Native style objects and custom render slots are separate design decisions,
not implied by this restricted wrapper contract.

### Visual slots

Like a slot recipe, the convenience adapter owns its anatomy and maps one
typed visual override to each existing part. Consumers can decorate a part
without replacing its DOM, primitive events, or accessibility contract:

```ts
// CheckboxProps
slotProps: {
  control: { className: 'consent-control' },
  indicator: { className: 'consent-mark' },
  error: { className: 'consent-error' }
}
```

| Family | Supported slot names |
| --- | --- |
| Checkbox | root, control, indicator, label, description, error |
| Switch | root, control, thumb, label, description, error |
| Select | root, control, trigger, valueText, indicator, label, positioner, content, item, itemText, itemIndicator, description, empty, error |
| Dialog | trigger, backdrop, positioner, content, title, description, body, closeTrigger |

`slotProps` is class-only deliberately: it preserves mandatory classes (such
as `rd-description` and `rd-button`), and never forwards arbitrary slot
attributes or handlers. A repeated Select item applies the same override to
every item. Conditional parts still render only when the adapter would render
them. The hidden native input/select is not a visual slot. Dialog's body
continues accepting framework-native children/slot/snippet without replacing
its title, focus trap or close trigger. Arbitrary replacement of primitive
parts and framework-specific style objects remain separate contracts.

### Recipe variants

The first concrete recipe axis is `size: 'sm' | 'md' | 'lg'` on Checkbox,
Switch, Select and Dialog. The adapters pass the size only to a shared recipe
resolver, which emits `data-rd-recipe` and `data-rd-size` on the wrapper.
Those attributes are reserved, and no numeric native input size or primitive
behavior is overridden. Omission and `md` preserve the selected theme's
original geometry; unknown JavaScript sizes fall back to `md`.

The CSS recipe explicitly sizes each family's controls: checkbox and switch
visual controls and their hit area, select trigger and option spacing, and
dialog panel width/padding. Dialog's size does not resize its trigger or
arbitrary nested content. Scoped rules stop at nested Ready wrappers, so
nested components keep their own recipe. `lg` dialog width is constrained by
the viewport; the standard keyboard/focus behavior is unchanged. This is not
a generic Chakra style-prop engine or a promise of unsupported variant axes.

### Form expansion

NumberInput, Combobox and OTPInput have existing outer divs, so they reuse
`rootProps`, `rootRef`, and typed visual slots. Combobox retains its
mandatory `rd-combobox` class by passing its base hook to the shared root
resolver. NumberInput separates its behavior props explicitly rather than
letting wrapper/slot keys fall into a primitive rest spread.

RadioGroup and Slider have their primitive element as the Ready root. They
accept the visual `slotProps.root.className` and additional declared class
slots, but do not accept the wrapper-specific ref/id/data contract. Adding
a div merely to claim API uniformity would change layout and accessibility.
See the family slot unions exported through the package's types subpath.

The next form batch extends the same visual slot contract to Field, Label,
Fieldset, FileUpload and Dynamic, keeping their native/primitive roots and
semantic IDs intact. Toggle and ToggleGroup reuse the existing div wrapper
contract. React Field now explicitly routes native input attributes rather
than leaking wrapper or visual slot metadata through a rest spread.

### Layout and navigation

Tabs and Breadcrumbs reuse their existing wrapper contract. Pagination, Collapsible, Progress, Avatar, Separator and AspectRatio expose only their typed visual classes on the existing primitive roots. Vue Collapsible and Progress retain their existing outer div but resolve the root slot on the primitive element. Orientation remains a behavioral and semantic prop routed to the underlying primitive, not an arbitrary visual variant. No new wrapper or native role override is introduced.

### Collections and navigation

Calendar, Collapse, Splitter and Tree use their existing div wrappers for native attributes/ref. Splitter preserves its mandatory rd-splitter hook; Calendar retains its inline grid guard. Tree passes the same typed slot classes through recursive nodes. Carousel, NavigationMenu, ScrollArea and Steps use existing native/primitive roots, never introduce wrapper refs, and preserve navigation/link semantics. Repeated items, panels and recursive nodes receive a shared class for each anatomy slot, not extra behavioral props.

### Overlays and status

FloatingPanel, Popover, Toast, Tooltip and Tour reuse their existing div wrappers and preserve internal focus, host, controller and modal session ownership. HoverCard retains the span and native anchor, not a div wrapper. Menu preserves the context-owned DOM and its capture handlers; its root is a visual slot rather than a wrapper-ref contract. The slot classes apply only to visible parts; aria-describedby references, IDs, primitive callbacks and native dialog behavior remain owned by the adapters.

### Specialized controls

Clipboard and Timer reuse their existing div wrappers; ColorPicker, QRCode, Edit and Signature retain their primitive/native roots and their own state, semantic IDs, and event handling. QRCode size remains a numeric display size rather than an arbitrary recipe variant. Signature segmentPath classes apply to completed and draft SVG paths without taking ownership of drawing events. The visual slot contract is now present on all 45 consumer families; this does not extend the pilot recipe axes or make every native element a ref target.
