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
