import { createMemo } from "solid-js"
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
import { createRootRef } from "../hooks/create-component-refs"

/** Reactive visual metadata for a direct primitive root. */
export function createRecipeStyles<R extends ReadyRecipe>(
  recipe: R,
  props: RecipeStyleOptions<NoInfer<R>>,
) {
  return {
    attributes: createMemo(() => resolveRecipeApi(recipe, props)),
    slotClass(slot: RecipeSlot<R>, base?: string) {
      return resolveSlotClass<RecipeSlot<R>>(props.slotProps, slot, base)
    },
  }
}

/** Bind the recipe to an outer wrapper, keeping behavior props off its DOM. */
export function createSlotRecipe<R extends ReadyRecipe>(
  recipe: R,
  props: RecipeStyleOptions<NoInfer<R>>,
  base?: string,
) {
  let element: HTMLDivElement | undefined
  createRootRef(
    () => props.rootRef,
    () => element,
  )
  const { attributes, slotClass } = createRecipeStyles(recipe, props)
  const rootProps = createMemo(() => {
    const root = resolveRootApi(props.rootProps, base)
    return { class: root.className, ...root.attributes, ...attributes() }
  })
  return {
    element: () => element,
    ref: (node: HTMLDivElement) => {
      element = node
    },
    rootProps,
    slotClass,
  }
}
