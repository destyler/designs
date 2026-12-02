# Designs product release readiness

This is a component library candidate, not a Storybook-only deliverable. Keep
the product branch separate from the existing Storybook review until its
dependency and API changes have been reviewed.

## Evidence at the shared API checkpoint

Implementation revision `e2ab10f8be1d7b50cd09c6e1d4ecee66d06e1d76`, pinned
by `58df813`, covers 45 consumer families on React, Vue, Solid and Svelte.

- Full repository regression: 353 passed, none failed or skipped at
  `58df813`. This is local evidence, not remote CI.
- Actual packed Vite browser consumer: all four framework targets passed
  the shared slot, wrapper, state, selected behavior and theme contracts.
- Four actual SSR contracts passed; packed positive contracts and exact
  negative diagnostics passed (React/Vue 68 each; Solid/Svelte 69 each).
- 180 Storybook usage sources type-check. This is supplemental verification,
  not the product or a substitute for the consumer tests.

## Distribution decision

The current archive is `@destyler/ready-prototype@0.0.0` with
`private: true`. It deliberately ships typed framework source, not
compiler-neutral JavaScript. Consumers select one framework entry and
its matching UI/runtime peers. CSS is a side-effect export and does not
depend on Storybook, Tailwind or Emotion.

The independent pnpm test updates the current file dependency against
the previously resolved consumer locks, deletes each generated
consumer's node_modules, reinstalls with the frozen lockfile, checks the
new archive integrity, resolves the intended framework entry and CSS
exports, and checks/builds the actual quickstart. This validates the
locked dependency set. A fresh resolution requested Rollup 4.69.0, which
was not in the offline store. Do not report fresh online pnpm resolution
as verified by the seeded run.

On Node 24.14.0 / pnpm 11.5.3, the updated quickstart passed independent
installation, node_modules-free frozen reinstall, type checking and Vite
production build for all four selected framework peer sets. The pack
integrity was
`sha512-sXGogjhFen9xvAAa2ufGzD/JJHHVfx2wynH8K5Dlav59R6MgIA4MLXqDJTBV8ME0BSMqoT/hK6Zbf26nby9fHQ==`.
The lock contained that integrity. Browser checks opened the actual
independent production builds at 360px, verified the default Select value,
computed 4px custom trigger radius, option selection and Dialog Escape
after initial focus. A separate layered-import browser fixture verified
a later utility class override across the four adapters and preserved the
nested independent theme. The lock-seed path is local evidence rather
than a repository dependency.

The project should retain the source candidate until an explicit
distribution choice is approved. A production compiled variant should
verify React ESM and declarations, Vue compiled SFCs and declarations,
Solid's SSR/client compilation behavior and Svelte's compiler-compatible
distribution separately. Do not replace the four framework entries with
one React-specific internal runtime. Choose the public package name,
version/release policy and project license before enabling publication.
The private package currently has no declared license for its own code;
the shadcn adaptation notice is not a substitute for that decision.

### Compiled React and Vue distribution experiments

The source package is unchanged. The opt-in
`scripts/verify-ready-compiled.mjs <consumer pnpm-lock.yaml> [react|vue|solid|svelte] [Svelte packager directory]`
generates an isolated private single-framework archive with ESM JavaScript
and declarations, preserving individual modules and external framework/UI
peers. React uses tsc; Vue uses vue-tsc declarations with a Vite SFC
library build. No raw TSX or Vue SFC is packed in these archives.
The emitted relative module specifiers point to real JavaScript files
(including declaration imports). The CSS and theme exports remain independent.

At the native-ref implementation checkpoint, the private experiment passed
a seeded offline pnpm installation and node_modules-free frozen reinstall
with the exact archive integrity, bundler and NodeNext type checking,
Vite production build, and direct Node ESM SSR without a TS/JSX loader.
All 45 component exports and the toast-controller export resolved; the four
pilot controls rendered on the server without invoking their native refs.
The standalone production browser quickstart at 360px passed the default
value, custom slot radius, option selection and dialog Escape checks.
The Vue experiment also passed the same independent install, NodeNext and
Vue SFC type checking, production build, and direct Node ESM SSR with the
compiled render functions. Both NodeNext tests reject a button callback
passed to the native checkbox input ref. These are experimental results,
not a published or selected distribution. Solid and Svelte follow a different
compiler-aware contract below; a fresh consumer registry resolution remains
unverified.
The build emitted the existing upstream @destyler/date interop and chunk-size
warnings, not an application build failure.

### Solid and Svelte compiler-compatible distribution experiments

Solid must let the consuming framework choose DOM or server compilation.
The published UI 0.0.6 peer's native Node import resolves its client JS
and fails with a client-only API error. Therefore a browser-only precompiled
Ready entry cannot be truthfully advertised as direct Node SSR. The private
Solid experiment emits JSX and declarations with TypeScript, compiles
ordinary shared TS to JS, and selects JSX via the `solid` condition.
An independently installed package passed Vite client and bundled SSR builds
using the Solid compiler, NodeNext positive and negative native-ref types,
and an actual SSR-markup hydration browser fixture. The UI peer is not
duplicated or bundled into the archive.

Svelte follows the [official packaging contract](https://svelte.dev/docs/kit/packaging):
retain Svelte components for the consumer compiler, transpile shared TS,
and ship declarations. The isolated experiment used @sveltejs/package 2.5.8
with TypeScript 5.9.3 and Svelte 5.57.2. Version 3.0.3 required TypeScript 6,
so it was not forced into the existing dependency set. The actual generated
declarations exposed import-name collisions in Checkbox, Select and Dialog;
source aliases now avoid those conflicts. The experiment provides the
standard Svelte declaration files as well as equivalent arbitrary-extension
declarations for NodeNext; relative shared module specifiers are explicit.
The independent Svelte project passed NodeNext positive and negative ref
types, svelte-check, Vite production build, bundled SSR and browser hydration.
There were no diagnostics attributed to the Ready declarations in an
additional NodeNext check without skipLibCheck (unrelated dependency
diagnostics remain). Browser quickstarts at 360px passed the same selection,
slot style and dialog checks on both client-rendered and hydrated pages.

Both experiments use seeded offline pnpm locks and frozen reinstallation;
the Svelte packaging tool itself was installed into an isolated temporary
workspace. This establishes viable compiler-compatible distribution paths,
not a finalized package manifest or toolchain. The four framework archives and Solid/Svelte hydration fixtures are now
reproducible from the repository verifier. The Svelte packager argument points
to an isolated, preinstalled @sveltejs/package 2.5.8 directory, not a new
repository dependency. Its temporary repository-dependency symlink is removed
before independent consumer installation. Actual publication still needs an
explicit package naming, license, version and CI/release choice.



## Proposed distribution principle

Use a common component model, typed visual slots, props, behavior and
theme contract without forcing framework internals through a common
renderer. Preserve framework-native lifecycle and compilation targets.
The product owner confirmed this direction. The current private candidate
does not reserve a public npm name or establish licensing.

An additional unified private archive was assembled using
`scripts/assemble-ready-distribution.mjs <react evidence> <vue evidence> <solid evidence> <svelte evidence>`.
Each framework has a separate runtime directory, with framework-native
entry conditions and one shared CSS export. The unified tarball is 209,295
bytes compressed (1,537,684 bytes unpacked, 856 files). All four fresh
consumer directories installed this exact tarball with seeded offline locks,
removed node_modules and performed frozen reinstall, and proved only their
selected UI peer was installed. Bundler and NodeNext types, Vite production
builds, native React/Vue SSR, compiler-built Solid/Svelte SSR, all four
360px browser quickstarts and both hydrated browser quickstarts passed.
The evidence integrity was
`sha512-zJUP9e2Mi7lD/xbxb0VhyXWyRyhVHG/9MRvlvmshp0hoWXy02e2f+dAQkrU8n6BaNxlqX9hrIYTSv9U92xx8yg==`.
The source package is unchanged. The verifier accepts the exact archive
through `--archive <path>`. A single package with four subpath exports is
therefore a viable product option; the public name, license and release
strategy still require owner review.

The latest component-source checkpoint with Svelte declaration collision
fixes and pinned usage links (`a4a578a`) passed the full local regression
353/353, with no failures or skips. The four independent experimental
archives also passed installation, frozen reinstall, type checks,
production builds, SSR (native Node for React/Vue; consumer compiler for
Solid/Svelte), and standalone 360px browser tests. Solid/Svelte hydration
pages passed separately.

## React App Router release gate

On December 1, an independently installed exact unified private tarball was
tested in Next.js 16.4.6. The production build failed in both Turbopack and
Webpack because the published `@destyler/date@0.3.6` reaches for a non-existent
`default` export of `@internationalized/date`. This is an upstream dependency
blocker, not a Vite or ordinary Node SSR failure. The old archive also lacked
a React client entry boundary: after a temporary diagnostic-only change in the
isolated installed date dependency (using Reflect.get for its optional
default), the App Router build reached page collection but failed because
createContext was not available in the RSC environment.

The local Ready React public entry now declares and preserves its client
boundary (`461decd`). A new private archived candidate with the unchanged
published peers and the isolated diagnostic date workaround compiled its
Next.js production pages. A production server browser test at 360px
passed the Server Component page importing a Select with serializable props,
a controlled Client Component Select, both option changes, dialog Escape,
theme CSS and no page errors. No upstream package or published registry
artifact was changed. The diagnostic workaround does not constitute
out-of-the-box Next.js compatibility: fix and release the upstream
date dependency through the normal Core/UI dependency workflow, then repeat
the clean Next production test against actual published versions.

The upstream source at `packages/shareds/date/src/internationalized-date.ts`
(main blob `feb5de640d19792864cc0a1cb7b643ae51bff2c5`) still matches
the failing static property access. A bounded source-level proof replaced
only the optional fallback expression with:

```ts
const optionalDefault = Reflect.get(dateModule, 'default') as typeof dateModule | undefined
```

This retains named export precedence and the legacy fallback. Strict
NodeNext TypeScript compilation and actual Node execution verified all
19 bindings with both `@internationalized/date@3.0.0` (namespace default
present) and `3.12.4` (no namespace default), including date arithmetic and
end-of-month behavior. The same access change in the installed date
artifact was the diagnostic Next test above. No Core source commit,
Core/UI release or dependency version bump is implied.

After the React entry boundary fix, the full local Designs suite again
passed 353/353 (source pin `52f27b9`, no fails/skips). The refreshed unified
private archive also passed all four independent pnpm seeded-lock
installation, frozen reinstall, types and production builds. The installed
published date module was restored in the Next fixture and the clean build
again failed on the upstream missing default export.

The user subsequently authorized fixing the problem while deferring the
public Designs name. Core's local fix commit
`6461e68559e597e6a530ab2ee0726ea2cd8ffb2d` corrects both the runtime
interop and the packed consumer gate, which previously accepted this exact
missing-default warning. The gate now requires zero baseline warnings and
deliberately restores the bad static default access as a negative control,
in addition to missing namespace and named-export controls.

The genuine Core date tarball was built from that source using Node 24.16.0,
the repository's tsdown configuration, locked tsdown 0.23.1/Rolldown 1.2.13,
and pnpm pack. All 277 date unit tests in 11 files passed. The date-specific
portion of the packed consumer gate passed native and Chromium runtime
assertions, 216 ISO cases per peer per runtime, strict types for all three
resolution modes, zero baseline Vite 8.3.4 warnings and all export controls
for exact peer versions 3.0.0, 3.10.1 and 3.12.4. The unrelated workspace
package portions of that gate were not rerun in the sparse checkout.

A new independent Next.js 16.4.6 project installed the privately built
Core date tarball and the exact newest Designs unified tarball (not a patched
node_modules). Package lock integrity and single installed copy were
verified. Both Turbopack and Webpack production builds and real browser
interactions at 360px passed, including server-page Select, controlled
Select callback, Dialog Escape, theme CSS, and inline Calendar date
selection and next-month navigation. Reproduce with:

```sh
node scripts/verify-ready-next-consumer.mjs <ready.tgz> --date-archive <core-date.tgz>
```

The optional date archive is a deliberate local dependency; omit it when
testing the actual published dependency after the normal Core release.
This proves the local fix without manual dependency edits, but not public
npm availability, remote CI, or permission to publish.



## Published Core and UI integration (2026-12-01)

Core [0.3.7](https://github.com/destyler/destyler/releases/tag/v0.3.7) and
UI [0.0.7](https://github.com/destyler/ui/releases/tag/v0.0.7) were published
through their standard main-based release workflows. The four UI manifests
require `^0.3.7`; updating only UI React in a real existing UI 0.0.6/Core
0.3.6 npm lock (without dependency overrides) moved all 69 Core packages to
0.3.7 and passed strict-peer frozen `npm ci`.

At that checkpoint, the private Ready prototype pinned the four UI adapters to 0.0.7; name,
version, publication status and licensing remain unchanged. The updated
source passed 353/353 tests. Fresh framework-specific compiled archives
passed frozen pnpm installs, NodeNext declarations, production Vite builds
and React/Vue native SSR or Solid/Svelte compiler SSR fixtures. The new
unified tarball (`sha512-NtPgrSxHhuA+joHUYurQuoTzxK4/DhfI7hnVv0xeVcS50aH4154QB77zzWPOO0naZN8hs2trnovryUPaLAiBJA==`)
passed four independent seeded-lock/frozen pnpm documented consumers,
production builds, types and actual Chromium 360px interaction checks.
All four locks resolved UI 0.0.7 and Calendar/Date 0.3.7.

A clean independent Next.js 16.4.6 consumer installed the exact unified
archive plus registry UI 0.0.7 and 69 Core 0.3.7 packages with no local Core
archive or node_modules modification. Turbopack and Webpack production
builds, server-page Select, controlled Select, Dialog Escape, theme CSS and
Calendar selection/month navigation passed in Chromium at 360px.

```sh
node scripts/verify-ready-next-consumer.mjs <ready.tgz>
```

A pnpm 11.5.3 config CLI timeout typed as a string caused an unrelated
consumer-runner failure. The runner now uses pnpm defaults, retaining the
existing 180-second subprocess timeout and frozen lock assertions; rerun
passed. The compiled consumer opt-in environment `READY_CONSUMER_ONLINE=1`
allows new registry versions to refresh seed locks before frozen offline
reinstall. None of these checks publishes the private Ready candidate.

## Remaining acceptance gates

- Four-family native focus pilot: Checkbox/Switch inputRef and Select/Dialog triggerRef, separate from wrapper refs; expand only when a use case and native ownership justify it.
  Direct primitive roots own IDs and do not accept an arbitrary wrapper API.
- Keep component-specific behavior and visual axes separate: QR size is
  numeric geometry, Tabs and ScrollArea orientation affects semantics.
  Size recipes are implemented for four pilot families, not all 45.
- Confirm CSS cascade, inherited tokens, scope isolation and utility layer
  ordering in the intended application bundlers. The shadcn extension only
  implements component-level recipes for Checkbox, Switch, Select and Dialog;
  other families inherit tokens.
- Screen-reader acceptance, additional physical browsers, touch interaction
  and all clipping/nested-overlay permutations remain separate work. Existing
  known inline-overlay limits must not be erased by a green test count.
- Check the exact reviewable branch/package, remote CI, production artifacts
  and publication independently. No npm publication, merge or production
  deployment is implied by this local candidate.
