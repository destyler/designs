import type { Ref, RefCallback } from "react"

/** Merge object and callback refs without discarding React 19 callback cleanup. */
export function mergeRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  return (node) => {
    const cleanups = refs.map((ref) => {
      if (!ref) return undefined
      if (typeof ref === "function") {
        const cleanup = ref(node)
        return typeof cleanup === "function" ? cleanup : () => ref(null)
      }
      ref.current = node
      return () => {
        ref.current = null
      }
    })
    return () => {
      for (const cleanup of cleanups) cleanup?.()
    }
  }
}
