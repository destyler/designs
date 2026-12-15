import { validateAccessibleText } from "../../utils/accessible-text.js"
import type { ProgressProps } from "./types.js"

export function resolveProgress({
  label,
  value,
  min = 0,
  max = 100,
}: ProgressProps) {
  validateAccessibleText(label, "Progress", "label")
  if (
    !Number.isFinite(min) ||
    !Number.isFinite(max) ||
    max <= min ||
    !Number.isFinite(max - min)
  )
    throw new RangeError(
      "Ready Progress: min and max must define a finite increasing range.",
    )
  if (value !== null && (!Number.isFinite(value) || value < min || value > max))
    throw new RangeError(
      "Ready Progress: value must be null or a finite number within the range.",
    )
  // Normalize to a percentage of the configured range, rather than treating
  // an arbitrary raw value as a percentage. Never round an unfinished value
  // to 100%, nor present a non-zero value as 0%.
  const percentage =
    value === null
      ? null
      : value === min
        ? 0
        : value === max
          ? 100
          : Math.max(
              0.1,
              Math.min(
                99.9,
                Math.round(((value - min) / (max - min)) * 1000) / 10,
              ),
            )
  const valueText = percentage === null ? null : `${percentage}%`
  return { label, value, min, max, valueText }
}
