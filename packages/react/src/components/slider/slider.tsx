import * as Parts from "./namespace"
import {
  SliderRecipeProvider,
  SliderRootSlot,
  useSliderRecipeProps,
} from "./slots"
import { resolveRecipeStyles } from "../../styled-system/use-slot-recipe"
import { resolveOrientation } from "../../styled-system/recipe-contract"
import { resolveSlider } from "./model"
import type { SliderProps } from "./types"

export function Slider(props: SliderProps) {
  const { label, ...resolved } = resolveSlider(props)
  const recipeProps = useSliderRecipeProps(props)
  const { attributes } = resolveRecipeStyles("slider", recipeProps)
  return (
    <SliderRecipeProvider options={recipeProps}>
      <SliderRootSlot
        {...attributes}
        {...resolved}
        orientation={resolveOrientation("slider", props.orientation)}
        name={props.name}
        disabled={props.disabled}
        thumbAlignment="contain"
        onValueChange={(event) => props.onValueChange?.(event.value[0])}
      >
        <Parts.Label>{label}</Parts.Label>
        <Parts.ControlWrap>
          <Parts.Control>
            <Parts.Track>
              <Parts.Range />
            </Parts.Track>
            <Parts.Thumb index={0}>
              <Parts.HiddenInput disabled={props.disabled} />
              <Parts.ValueText aria-hidden="true" />
            </Parts.Thumb>
          </Parts.Control>
        </Parts.ControlWrap>
      </SliderRootSlot>
    </SliderRecipeProvider>
  )
}
