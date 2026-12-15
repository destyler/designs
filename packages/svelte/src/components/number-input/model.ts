import { validateAccessibleText } from "../../utils/accessible-text.js"
import type { NumberInputProps } from "./types.js"

export const numberInputFormat = {
  locale: "en-US",
  formatOptions: { useGrouping: false, maximumFractionDigits: 20 },
  pattern: "-?([0-9]+([.][0-9]*)?|[.][0-9]+)",
}

export function numberInputOptions({
  label,
  min = Number.MIN_SAFE_INTEGER,
  max = Number.MAX_SAFE_INTEGER,
  step = 1,
  spinOnPress,
  spinDelay,
  spinInterval,
  stopSpinOnPointerLeave,
}: Pick<
  NumberInputProps,
  "label" | "min" | "max" | "step" | "spinOnPress" | "spinDelay" | "spinInterval" | "stopSpinOnPointerLeave"
>) {
  validateAccessibleText(label, "NumberInput", "label")
  if (!Number.isFinite(min) || !Number.isFinite(max) || min > max)
    throw new RangeError(
      "Ready NumberInput: min and max must be finite, with min <= max.",
    )
  if (!Number.isFinite(step) || step <= 0)
    throw new RangeError("Ready NumberInput: step must be positive and finite.")
  return {
    ...numberInputFormat,
    min,
    max,
    step,
    ...(spinOnPress === undefined ? {} : { spinOnPress }),
    ...(spinDelay === undefined ? {} : { spinDelay }),
    ...(spinInterval === undefined ? {} : { spinInterval }),
    ...(stopSpinOnPointerLeave === undefined ? {} : { stopSpinOnPointerLeave }),
  }
}
