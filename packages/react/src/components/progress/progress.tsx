import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { useId } from "react"
import { Progress as Primitive } from "@destyler-kit/react"
import { resolveProgress } from "./model"
import type { ProgressProps } from "./types"

export function Progress(props: ProgressProps) {
  const labelId = useId()
  const { label, value, min, max, valueText } = resolveProgress(props)
  return (
    <Primitive.Root
      {...resolveRecipeApi("progress", props)}
      className={resolveSlotClass(props.slotProps, "root", "rd-component")}
      value={value}
      min={min}
      max={max}
    >
      <span
        className={resolveSlotClass(
          props.slotProps,
          "label",
          "rd-progress-label",
        )}
        id={labelId}
      >
        {label}
      </span>
      <Primitive.Track
        className={resolveSlotClass(props.slotProps, "track")}
        aria-labelledby={labelId}
      >
        <Primitive.Range
          className={resolveSlotClass(props.slotProps, "range")}
        />
      </Primitive.Track>
      {valueText !== null && (
        <span
          className={resolveSlotClass(
            props.slotProps,
            "valueText",
            "rd-progress-value",
          )}
          aria-hidden="true"
        >
          {valueText}
        </span>
      )}
    </Primitive.Root>
  )
}
