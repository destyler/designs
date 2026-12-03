import { resolveRecipeStyles } from "../../styled-system/use-slot-recipe"
import { resolveOrientation } from "../../../../shared/component-api"
import { Slider as Primitive } from "@destyler-kit/react"
import { resolveSlider, type SliderProps } from "../../../../shared/Slider"

export function Slider(props: SliderProps) {
  const { label, ...resolved } = resolveSlider(props)
  const { attributes, slotClass } = resolveRecipeStyles("slider", props)
  return (
    <Primitive.Root
      className={slotClass("root", "rd-component rd-slider")}
      {...attributes}
      {...resolved}
      orientation={resolveOrientation("slider", props.orientation)}
      name={props.name}
      disabled={props.disabled}
      thumbAlignment="center"
      onValueChange={(event) => props.onValueChange?.(event.value[0])}
    >
      <Primitive.Label className={slotClass("label")}>{label}</Primitive.Label>
      <div className={slotClass("controlWrap", "rd-slider-control-wrap")}>
        <Primitive.Control className={slotClass("control")}>
          <Primitive.Track className={slotClass("track")}>
            <Primitive.Range className={slotClass("range")} />
          </Primitive.Track>
          <Primitive.Thumb className={slotClass("thumb")} index={0}>
            <Primitive.HiddenInput disabled={props.disabled} />
          </Primitive.Thumb>
        </Primitive.Control>
      </div>
    </Primitive.Root>
  )
}
