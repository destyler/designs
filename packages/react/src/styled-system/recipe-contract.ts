/** Framework adapter for the System-owned static style contract. */
export * from "../../../system/src/recipe-contract"
import type {
  ReadyRecipe,
  RecipeOptions,
  RecipeSlot,
  ReadySlotProps,
} from "../../../system/src/recipe-contract"
import type { ReadyRootOptions } from "../hooks/dom-ref"
export type RecipeStyleOptions<R extends ReadyRecipe> = RecipeOptions<R> &
  ReadyRootOptions & {
    slotProps?: ReadySlotProps<RecipeSlot<R>>
  }
