import type { ComponentProps } from "react"
import { type Checkbox, type Dialog, Select } from "@destyler-ui/react"
import { createListCollection } from "@destyler-kit/react"
const collection = createListCollection({
  items: [{ label: "One", value: "one" }],
})
export const valid = (
  <Select.Root collection={collection} size="lg" variant="filled">
    <Select.Trigger />
  </Select.Root>
)
// @ts-expect-error visual variants are finite
export const invalidVariant: ComponentProps<typeof Select.Root>["variant"] =
  "solid"
export const invalidSlot: ComponentProps<typeof Checkbox.Root>["slotProps"] = {
  // @ts-expect-error slots are component-specific
  trigger: { className: "no" },
}
// @ts-expect-error native trigger refs are buttons, not inputs
export const invalidRef: ComponentProps<typeof Dialog.Trigger>["ref"] = (
  _element: HTMLInputElement | null,
) => {}
// @ts-expect-error the Ready API still validates its scalar value
export const invalidReady: ComponentProps<typeof Select>["value"] = ["one"]
