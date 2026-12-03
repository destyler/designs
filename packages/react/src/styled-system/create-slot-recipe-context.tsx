"use client"

import {
  createContext as createReactContext,
  createElement,
  forwardRef,
  useContext,
  useMemo,
} from "react"
import type {
  ComponentPropsWithoutRef,
  ComponentRef,
  ElementType,
  ForwardRefExoticComponent,
  ReactNode,
} from "react"
import { createContext } from "../create-context"
import type {
  ReadyRecipe,
  RecipeSlot,
  RecipeStyleOptions,
} from "./recipe-contract"
import { mergeRecipeDefaults, splitRecipeProps } from "./resolve-props"
import type { RecipeDefaults } from "./resolve-props"
import { mergeRefs } from "../merge-refs"
import { resolveRecipeStyles, useSlotRecipe } from "./use-slot-recipe"
import { styled } from "./factory"
import { cx } from "../utils/cx"

export type SlotRecipeProps<R extends ReadyRecipe> = RecipeStyleOptions<R>

type SlotStyles<R extends ReadyRecipe> = ReturnType<
  typeof resolveRecipeStyles<R>
>

/** A recipe owns one style context. Only finite metadata and classes are selected
 * at runtime; CSS is generated once by System, outside React. */
export function createSlotRecipeContext<R extends ReadyRecipe>({
  key: recipe,
  scope = "wrapper",
  base,
}: {
  key: R
  scope?: "wrapper" | "root"
  base?: string
}) {
  const [StylesProvider, useStyles] = createContext<SlotStyles<R>>(
    `${recipe} recipe`,
  )
  const PropsContext = createReactContext<RecipeDefaults<R> | undefined>(
    undefined,
  )
  PropsContext.displayName = `${recipe} recipe defaults`
  function useRecipeProps(options: SlotRecipeProps<R>) {
    const defaults = useContext(PropsContext)
    return mergeRecipeDefaults(defaults, options)
  }
  function RecipeProvider({
    options,
    children,
  }: {
    options: SlotRecipeProps<R>
    children: ReactNode
  }) {
    const styles = useMemo(
      () => resolveRecipeStyles(recipe, options),
      [options],
    )
    return <StylesProvider value={styles}>{children}</StylesProvider>
  }

  function withContext<C extends ElementType>(
    Component: C,
    slot: RecipeSlot<R>,
    base?: string,
  ) {
    return styled(
      Component,
      () => useStyles().slotClass(slot, base),
      `${recipe}.${slot}`,
    )
  }

  /** Separate style-only props from native Kit props instead of leaking them onto DOM. */
  function withProvider<C extends ElementType>(
    Component: C,
    slot?: RecipeSlot<R>,
    external = false,
  ) {
    type NativeProps = ComponentPropsWithoutRef<C>
    type Props = Omit<NativeProps, keyof SlotRecipeProps<R>> &
      SlotRecipeProps<R>
    const Root = forwardRef<ComponentRef<C>, Props>((props, ref) => {
      const { visual, native } = splitRecipeProps(
        recipe,
        props as Props,
        external,
      )
      const options = useRecipeProps(visual)
      const binding = useSlotRecipe(recipe, options, base)
      const mergedRef = useMemo(
        () =>
          mergeRefs<ComponentRef<C>>((node) => {
            binding.element.current = node as HTMLDivElement | null
          }, ref),
        [ref, binding.element],
      )
      if (scope === "root") {
        return (
          <RecipeProvider options={options}>
            {createElement(Component, {
              ...native,
              ...binding.rootProps,
              ref: mergedRef,
              className: cx(
                binding.rootProps.className,
                slot ? binding.slotClass(slot) : undefined,
                native.className as string | undefined,
              ),
            })}
          </RecipeProvider>
        )
      }
      return (
        <div ref={binding.element} {...binding.rootProps}>
          <RecipeProvider options={options}>
            {createElement(Component, {
              ...native,
              ref,
              className: cx(
                slot ? binding.slotClass(slot) : undefined,
                native.className as string | undefined,
              ),
            })}
          </RecipeProvider>
        </div>
      )
    })
    Root.displayName = `${recipe}.Root`
    return Root
  }

  function withRootProvider<C extends ElementType>(
    Component: C,
    slot?: RecipeSlot<R>,
  ) {
    const Root = withProvider(Component, slot, true)
    // Provider owns native orientation; the normal Root type is intentionally narrowed.
    return Root as unknown as ForwardRefExoticComponent<
      Omit<ComponentPropsWithoutRef<typeof Root>, "orientation"> &
        React.RefAttributes<ComponentRef<C>>
    >
  }
  return {
    RecipeProvider,
    PropsProvider: PropsContext.Provider,
    useRecipeProps,
    useStyles,
    withContext,
    withProvider,
    withRootProvider,
  }
}
