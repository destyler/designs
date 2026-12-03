import { untrack } from "svelte"
import {
  attachNativeRef,
  attachRootRef,
} from "../../../shared/component-api.js"
import type {
  NativeControl,
  NativeElement,
  ReadyRootOptions,
} from "../../../shared/component-api.js"

type RootElement = () => HTMLDivElement | undefined

export function createRootRef(
  callback: () => ReadyRootOptions["rootRef"],
  element: RootElement,
) {
  $effect(() => {
    const ref = callback(),
      node = element()
    return untrack(() => attachRootRef(ref, node))
  })
}

export function createNativeControlRef<F extends NativeControl>(
  family: F,
  callback: () =>
    | ((element: NativeElement<NoInfer<F>> | null) => void)
    | undefined,
  root: RootElement,
) {
  $effect(() => {
    const ref = callback(),
      node = root()
    return untrack(() => attachNativeRef(family, ref, node))
  })
}
