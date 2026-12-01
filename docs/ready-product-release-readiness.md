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
