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
| Native attributes and refs | Different framework fallthrough behavior; no stable generic native/ref forwarding contract. | Define per-part ownership, root versus input/trigger ref, and which ARIA/data/native props are supported before adding passthrough. |
| Custom composition | Simple text props and Dialog body content; arbitrary trigger/label/control replacements are not guaranteed. | Keep closed convenience components, and establish a documented slot/compound escape hatch where consumers actually need it. |
| Design variants | Theme scope and tokens exist; a standard size/variant contract is not yet general. | Add typed, component-specific variant rules only after the behavioral API is solid. |

This matrix is a product roadmap, not a claim these gaps have been implemented.
The current pure helper never emits unknown input keys, but Vue's automatic
root attribute inheritance is independent and must be considered explicitly in
a future native-prop policy. Do not claim cross-framework passthrough parity yet.

Checkbox and Select use the primitive mount baseline for native form reset; the
Ready state initializes from defaultChecked/defaultValue once. Dialog initializes
from defaultOpen once. Explicit controlled false or an empty string wins over the
default; default props are not dynamic state controls.
