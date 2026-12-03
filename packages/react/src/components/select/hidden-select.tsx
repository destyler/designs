"use client"

import { useRef, useEffect } from "react"
import { useSelectContext, useFieldContext } from "@destyler-kit/react"
import type { Option } from "../../../../shared/types"

// Preserve the primitive's requested reset baseline, but serialize only available options.
export function HiddenSelect({
  value,
  options,
  describedBy,
}: {
  value: string
  options: Option[]
  describedBy?: string
}) {
  const api = useSelectContext(),
    field = useFieldContext(),
    element = useRef<HTMLSelectElement>(null)
  // Reconcile after each primitive snapshot commits, including its native selection writes.
  useEffect(() => {
    const select = element.current
    if (select?.isConnected) {
      for (const option of select.options)
        option.selected = option.value === value
      select.value = value
    }
  }, [api, value, options])
  return (
    <select
      ref={element}
      {...api.getHiddenSelectProps()}
      defaultValue={value}
      aria-describedby={describedBy ?? field?.ariaDescribedby}
    >
      {!value && <option value="" />}
      {options.map((item) => (
        <option key={item.value} value={item.value} disabled={item.disabled}>
          {item.label}
        </option>
      ))}
    </select>
  )
}
