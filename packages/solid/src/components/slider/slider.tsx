import { createRecipeStyles } from "../../styled-system/create-slot-recipe"
import { resolveOrientation } from "../../styled-system/recipe-contract"
import { createMemo } from "solid-js"
import { Slider as Primitive } from "@destyler-kit/solid/slider"
import { resolveSlider } from "./model"
import type { SliderProps } from "./types"

export function Slider(props: SliderProps) {
  const resolved = createMemo(() => resolveSlider(props))
  const { attributes, slotClass } = createRecipeStyles("slider", props)
  return (
    <Primitive.Root
      class={slotClass("root", "rd-component rd-slider")}
      {...attributes()}
      orientation={resolveOrientation("slider", props.orientation)}
      min={resolved().min}
      max={resolved().max}
      step={resolved().step}
      value={resolved().value}
      defaultValue={resolved().defaultValue}
      name={props.name}
      disabled={props.disabled}
      thumbAlignment="contain"
      onValueChange={(event) => props.onValueChange?.(event.value[0])}
    >
      <Primitive.Label class={slotClass("label")}>
        {resolved().label}
      </Primitive.Label>
      <div class={slotClass("controlWrap", "rd-slider-control-wrap")}>
        <Primitive.Control class={slotClass("control")}>
          <Primitive.Track class={slotClass("track")}>
            <Primitive.Range class={slotClass("range")} />
          </Primitive.Track>
          <Primitive.Thumb class={slotClass("thumb")} index={0}>
            <Primitive.HiddenInput disabled={props.disabled} />
            <Primitive.ValueText
              class={slotClass("valueText")}
              aria-hidden="true"
            />
          </Primitive.Thumb>
        </Primitive.Control>
      </div>
    </Primitive.Root>
  )
}
