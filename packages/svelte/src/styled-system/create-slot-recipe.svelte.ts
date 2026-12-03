import {
  resolveRecipeApi,
  resolveRootApi,
  resolveSlotClass,
} from "../../../shared/component-api.js"
import type {
  ReadyRecipe,
  RecipeSlot,
  RecipeStyleOptions,
} from "../../../shared/component-api.js"

/** Read Svelte props via an accessor so variant changes stay reactive. */
export function createSlotRecipe<R extends ReadyRecipe>(
  recipe: R,
  getProps: () => RecipeStyleOptions<NoInfer<R>>,
  base?: string,
) {
  const root = $derived.by(() => {
    const props = getProps()
    const root = resolveRootApi(props.rootProps, base)
    return { ...root, recipe: resolveRecipeApi(recipe, props) }
  })
  return {
    get root() {
      return root
    },
    slotClass(slot: RecipeSlot<R>, base?: string) {
      return resolveSlotClass<RecipeSlot<R>>(getProps().slotProps, slot, base)
    },
  }
}
