import { watch } from "vue"
import type { Ref } from "vue"
import { attachNativeRef, attachRootRef } from "../../../shared/component-api"
import type {
  NativeControl,
  NativeElement,
  ReadyRootOptions,
} from "../../../shared/component-api"

type RootElement = Ref<HTMLDivElement | undefined>

export function useRootRef(
  callback: () => ReadyRootOptions["rootRef"],
  element: RootElement,
) {
  watch(
    [callback, element],
    ([ref, node], _, onCleanup) => {
      const cleanup = attachRootRef(ref, node)
      if (cleanup) onCleanup(cleanup)
    },
    { flush: "post" },
  )
}

export function useNativeControlRef<F extends NativeControl>(
  family: F,
  callback: () =>
    | ((element: NativeElement<NoInfer<F>> | null) => void)
    | undefined,
  root: RootElement,
) {
  watch(
    [callback, root],
    ([ref, node], _, onCleanup) => {
      const cleanup = attachNativeRef(family, ref, node)
      if (cleanup) onCleanup(cleanup)
    },
    { flush: "post" },
  )
}
