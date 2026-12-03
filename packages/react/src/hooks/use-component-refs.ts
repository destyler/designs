"use client"

import { useEffect } from "react"
import type { RefObject } from "react"
import { attachNativeRef, attachRootRef } from "./dom-ref"
import type { NativeControl, NativeElement, ReadyRootOptions } from "./dom-ref"

type RootElement = RefObject<HTMLDivElement | null>

export function useRootRef(
  callback: ReadyRootOptions["rootRef"],
  element: RootElement,
) {
  useEffect(() => attachRootRef(callback, element.current), [callback, element])
}

/** Outer layout and native focus target have separate ownership and cleanup. */
export function useNativeControlRef<F extends NativeControl>(
  family: F,
  callback: ((element: NativeElement<NoInfer<F>> | null) => void) | undefined,
  root: RootElement,
) {
  useEffect(
    () => attachNativeRef(family, callback, root.current),
    [family, callback, root],
  )
}
