"use client"

import { useRef } from "react"
import {
  resolveRecipeApi,
  resolveRootApi,
  resolveSlotClass,
} from "../../../shared/component-api"
import type {
  ReadyRecipe,
  RecipeSlot,
  RecipeStyleOptions,
} from "../../../shared/component-api"
import { useRootRef } from "../hooks/use-component-refs"

/** Direct-root components use visual metadata without allocating a wrapper or ref. */
export function resolveRecipeStyles<R extends ReadyRecipe>(
  recipe: R,
  props: RecipeStyleOptions<NoInfer<R>>,
) {
  return {
    attributes: resolveRecipeApi(recipe, props),
    slotClass(slot: RecipeSlot<R>, base?: string) {
      return resolveSlotClass<RecipeSlot<R>>(props.slotProps, slot, base)
    },
  }
}

/** Bind a static recipe and a native outer wrapper to one instance. */
export function useSlotRecipe<R extends ReadyRecipe>(
  recipe: R,
  props: RecipeStyleOptions<NoInfer<R>>,
  base?: string,
) {
  const element = useRef<HTMLDivElement>(null)
  useRootRef(props.rootRef, element)
  const root = resolveRootApi(props.rootProps, base)
  const { attributes, slotClass } = resolveRecipeStyles(recipe, props)
  return {
    element,
    rootProps: { className: root.className, ...root.attributes, ...attributes },
    slotClass,
  }
}
