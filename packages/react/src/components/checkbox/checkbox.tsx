"use client"

import { resolveFieldApi } from "../../../../shared/component-api"
import { validateAccessibleText } from "../../../../shared/accessible-text"
import type { CheckboxProps } from "../../../../shared/types"
import { useState, useId, useEffect } from "react"
import { Checkbox as Primitive, useFieldContext } from "@destyler-kit/react"
import { useSlotRecipe } from "../../styled-system/use-slot-recipe"
import { useNativeControlRef } from "../../hooks/use-component-refs"

export function Checkbox(props: CheckboxProps) {
  validateAccessibleText(props.label, "Checkbox", "label")
  const [local, setLocal] = useState(props.defaultChecked ?? false)
  const descriptionId = useId()
  const errorId = useId(),
    field = useFieldContext()
  const {
    element: container,
    rootProps,
    slotClass,
  } = useSlotRecipe("checkbox", props)
  useNativeControlRef("checkbox", props.inputRef, container)
  const api = resolveFieldApi(
    props,
    { description: descriptionId, error: errorId },
    field,
  )
  const describedBy = api.accessibility.describedBy
  useEffect(() => {
    container.current
      ?.querySelector("input")
      ?.setCustomValidity(props.error ?? "")
  }, [props.error])
  return (
    <div ref={container} {...rootProps}>
      <Primitive.Root
        className={slotClass("root")}
        {...api.behavior}
        checked={props.checked ?? local}
        onCheckedChange={(d) => {
          const value = d.checked === true
          setLocal(value)
          props.onCheckedChange?.(value)
        }}
      >
        <Primitive.Control
          className={slotClass("control")}
          aria-describedby={describedBy}
        >
          <Primitive.Indicator className={slotClass("indicator")}>
            <span aria-hidden="true">✓</span>
          </Primitive.Indicator>
        </Primitive.Control>
        <Primitive.Label className={slotClass("label")}>
          {props.label}
        </Primitive.Label>
        <Primitive.HiddenInput aria-describedby={describedBy} />
      </Primitive.Root>
      {api.text.hasDescription && (
        <p
          id={descriptionId}
          className={slotClass("description", "rd-description")}
        >
          {props.description}
        </p>
      )}
      {props.error && (
        <p id={errorId} className={slotClass("error", "rd-error")}>
          {props.error}
        </p>
      )}
    </div>
  )
}
