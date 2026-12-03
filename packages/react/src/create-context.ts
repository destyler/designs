"use client"

import { createContext as createReactContext, useContext } from "react"

/** Create a named provider and a hook that fails clearly outside its root. */
export function createContext<T>(name: string) {
  const context = createReactContext<T | undefined>(undefined)
  context.displayName = name
  function useNamedContext() {
    const value = useContext(context)
    if (value === undefined)
      throw new Error(`${name} requires its matching Root`)
    return value
  }
  return [context.Provider, useNamedContext] as const
}
