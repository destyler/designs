import {
  readyRecipeContracts,
  resolveOrientation,
} from "../../../shared/component-api"
import type {
  ReadyRecipe,
  RecipeStyleOptions,
} from "../../../shared/component-api"
import { cx } from "../utils/cx"

export type RecipeDefaults<R extends ReadyRecipe> = Omit<
  RecipeStyleOptions<R>,
  "rootProps" | "rootRef" | "orientation"
>

/** Provider defaults are visual only. Native behavior and ref ownership remain local. */
export function mergeRecipeDefaults<R extends ReadyRecipe>(
  defaults: RecipeDefaults<R> | undefined,
  props: RecipeStyleOptions<R>,
): RecipeStyleOptions<R> {
  if (!defaults) return props
  const merged = {
    ...defaults,
    ...Object.fromEntries(
      Object.entries(props).filter(([, value]) => value !== undefined),
    ),
  } as RecipeStyleOptions<R>
  type ClassMap = Record<string, { className?: string } | undefined>
  const defaultSlots = defaults.slotProps as ClassMap | undefined
  const localSlots = props.slotProps as ClassMap | undefined
  const slots: ClassMap = { ...defaultSlots, ...localSlots }
  for (const key of Object.keys(slots)) {
    slots[key] = {
      className: cx(
        defaultSlots?.[key]?.className,
        localSlots?.[key]?.className,
      ),
    }
  }
  return { ...merged, slotProps: slots as RecipeStyleOptions<R>["slotProps"] }
}

/** Classify recipe arguments so visual attributes never leak into Kit/DOM props. */
export function splitRecipeProps<R extends ReadyRecipe>(
  recipe: R,
  props: RecipeStyleOptions<R> & object,
  external: boolean,
) {
  const { rootProps, rootRef, slotProps, ...remaining } = props
  const visual: Record<string, unknown> = { rootProps, rootRef, slotProps }
  const native = { ...remaining } as Record<string, unknown>
  for (const key of Object.keys(readyRecipeContracts[recipe].variants)) {
    visual[key] = native[key]
    delete native[key]
  }
  // Orientation belongs to both the variant recipe and native machine behavior.
  if (recipe === "radio-group" || recipe === "slider") {
    const state = native.value as
      | { getRootProps?: () => Record<string, unknown> }
      | undefined
    const actual = resolveOrientation(
      recipe,
      external
        ? state?.getRootProps?.()["data-orientation"]
        : visual.orientation,
    )
    visual.orientation = actual
    if (!external) native.orientation = actual
  }
  return { visual: visual as RecipeStyleOptions<R>, native }
}
