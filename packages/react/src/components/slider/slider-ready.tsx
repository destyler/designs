import * as Parts from "./namespace"
import {
  SliderRecipeProvider,
  SliderRootSlot,
  useSliderRecipeProps,
} from "./slider"
import { resolveRecipeStyles } from "../../styled-system/use-slot-recipe"
import { resolveOrientation } from "../../../../shared/component-api"
import { resolveSlider, type SliderProps } from "../../../../shared/Slider"

export function SliderReady(props: SliderProps) {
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
        thumbAlignment="center"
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
            </Parts.Thumb>
          </Parts.Control>
        </Parts.ControlWrap>
      </SliderRootSlot>
    </SliderRecipeProvider>
  )
}
