import { computed, ref } from "vue"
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

/** Reactive visual metadata for a direct primitive root. */
export function useRecipeStyles<R extends ReadyRecipe>(
  recipe: R,
  props: RecipeStyleOptions<NoInfer<R>>,
) {
  return {
    attributes: computed(() => resolveRecipeApi(recipe, props)),
    slotClass(slot: RecipeSlot<R>, base?: string) {
      return resolveSlotClass<RecipeSlot<R>>(props.slotProps, slot, base)
    },
  }
}

/** Vue owns the post-render element lifecycle; recipe metadata stays pure and static. */
export function useSlotRecipe<R extends ReadyRecipe>(
  recipe: R,
  props: RecipeStyleOptions<NoInfer<R>>,
  base?: string,
) {
  const element = ref<HTMLDivElement>()
  useRootRef(() => props.rootRef, element)
  const { attributes, slotClass } = useRecipeStyles(recipe, props)
  const root = computed(() => ({
    ...resolveRootApi(props.rootProps, base),
    recipe: attributes.value,
  }))
  return { element, root, slotClass }
}
