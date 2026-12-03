"use client"

import { resolveFieldApi } from "../../../../shared/component-api"
import { validateAccessibleText } from "../../../../shared/accessible-text"
import type { CheckboxProps } from "../../../../shared/types"
import { useState, useId, useEffect } from "react"
import { useFieldContext } from "@destyler-kit/react"
import * as Parts from "./namespace"
import {
  CheckboxRecipeProvider,
  CheckboxRootSlot,
  useCheckboxRecipeProps,
} from "./checkbox"
import { useSlotRecipe } from "../../styled-system/use-slot-recipe"
import { useNativeControlRef } from "../../hooks/use-component-refs"

export function CheckboxReady(props: CheckboxProps) {
  validateAccessibleText(props.label, "Checkbox", "label")
  const [local, setLocal] = useState(props.defaultChecked ?? false)
  const descriptionId = useId()
  const errorId = useId(),
    field = useFieldContext()
  const recipeProps = useCheckboxRecipeProps(props)
  const { element: container, rootProps } = useSlotRecipe(
    "checkbox",
    recipeProps,
  )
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
    <CheckboxRecipeProvider options={recipeProps}>
      <div ref={container} {...rootProps}>
        <CheckboxRootSlot
          {...api.behavior}
          checked={props.checked ?? local}
          onCheckedChange={(d) => {
            const value = d.checked === true
            setLocal(value)
            props.onCheckedChange?.(value)
          }}
        >
          <Parts.Control aria-describedby={describedBy}>
            <Parts.Indicator>
              <span aria-hidden="true">✓</span>
            </Parts.Indicator>
          </Parts.Control>
          <Parts.Label>{props.label}</Parts.Label>
          <Parts.HiddenInput aria-describedby={describedBy} />
        </CheckboxRootSlot>
        {api.text.hasDescription && (
          <Parts.Description id={descriptionId}>
            {props.description}
          </Parts.Description>
        )}
        {props.error && <Parts.Error id={errorId}>{props.error}</Parts.Error>}
      </div>
    </CheckboxRecipeProvider>
  )
}
