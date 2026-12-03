import { createEffect, onCleanup, untrack } from "solid-js"
import type { Accessor } from "solid-js"
import { attachNativeRef, attachRootRef } from "../../../shared/component-api"
import type {
  NativeControl,
  NativeElement,
  ReadyRootOptions,
} from "../../../shared/component-api"

type RootElement = Accessor<HTMLDivElement | undefined>

export function createRootRef(
  callback: Accessor<ReadyRootOptions["rootRef"]>,
  element: RootElement,
) {
  createEffect(() => {
    const ref = callback()
    const cleanup = untrack(() => attachRootRef(ref, element()))
    if (cleanup) onCleanup(cleanup)
  })
}

export function createNativeControlRef<F extends NativeControl>(
  family: F,
  callback: Accessor<
    ((element: NativeElement<NoInfer<F>> | null) => void) | undefined
  >,
  root: RootElement,
) {
  createEffect(() => {
    const ref = callback()
    const cleanup = untrack(() => attachNativeRef(family, ref, root()))
    if (cleanup) onCleanup(cleanup)
  })
}
