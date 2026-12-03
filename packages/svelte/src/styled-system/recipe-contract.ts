/** Framework adapter for the System-owned static style contract. */
export * from "../../../system/src/recipe-contract.js"
import type {
  ReadyRecipe,
  RecipeOptions,
  RecipeSlot,
  ReadySlotProps,
} from "../../../system/src/recipe-contract.js"
import type { ReadyRootOptions } from "../hooks/dom-ref.js"
export type RecipeStyleOptions<R extends ReadyRecipe> = RecipeOptions<R> &
  ReadyRootOptions & {
    slotProps?: ReadySlotProps<RecipeSlot<R>>
  }
