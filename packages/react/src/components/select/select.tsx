"use client"

import { resolveFieldApi } from "../../hooks/field-api"
import {
  resolveSingleSelection,
  toSingleSelection,
  validateSelectOptions,
} from "./model"
import { validateAccessibleText } from "../../utils/accessible-text"
import type { SelectProps } from "./types"
import { HiddenSelect } from "./hidden-select"

import { useState, useId, useEffect, useRef } from "react"
import {
  useFieldContext,
  usePresenceContext,
  createListCollection,
} from "@destyler-kit/react"
import * as Parts from "./namespace"
import {
  SelectRecipeProvider,
  SelectRootSlot,
  useSelectRecipeProps,
} from "./slots"
import { useSlotRecipe } from "../../styled-system/use-slot-recipe"
import { useNativeControlRef } from "../../hooks/use-component-refs"

// Keep the described-by node mounted, but never model it as a listbox option.
function EmptyMessage({ id, message }: { id: string; message: string }) {
  const presence = usePresenceContext()
  return (
    <Parts.Empty
      id={id}
      hidden={presence.getPresenceProps().hidden}
      aria-hidden="true"
    >
      {message}
    </Parts.Empty>
  )
}

export function Select(props: SelectProps) {
  validateAccessibleText(props.label, "Select", "label")
  validateAccessibleText(
    props.emptyMessage ?? "No options available",
    "Select",
    "emptyMessage",
  )
  const [local, setLocal] = useState(props.defaultValue ?? "")
  const requested = props.value ?? local
  // Retain the requested key while async/missing options render an actual empty selection.
  const selection = resolveSingleSelection(requested, props.options)
  const value = selection.visibleValue
  const descriptionId = useId()
  const emptyId = useId()
  const errorId = useId(),
    field = useFieldContext()
  const api = resolveFieldApi(
    props,
    { description: descriptionId, error: errorId, empty: emptyId },
    field,
    props.options.length === 0,
  )
  const describedBy = api.accessibility.describedBy
  const recipeProps = useSelectRecipeProps(props)
  const { element: container, rootProps } = useSlotRecipe("select", recipeProps)
  useNativeControlRef("select", props.triggerRef, container)
  const current = useRef(value)
  current.current = value
  useEffect(() => {
    container.current
      ?.querySelector("select")
      ?.setCustomValidity(props.error ?? "")
  }, [props.error])
  const sync = () => {
    const input = container.current?.querySelector("select")
    if (input?.isConnected) {
      for (const option of input.options)
        option.toggleAttribute("selected", option.value === current.current)
      input.value = current.current
    }
  }
  useEffect(() => {
    // The primitive can populate hidden options after this adapter's effect.
    const observer = new MutationObserver(sync)
    const target =
      container.current?.querySelector("select") ?? container.current
    if (target) observer.observe(target, { childList: true, subtree: true })
    const timer = setTimeout(sync, 0)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [value, props.options])
  const collection = createListCollection({
    items: validateSelectOptions(props.options),
  })
  return (
    <SelectRecipeProvider options={recipeProps}>
      <div ref={container} {...rootProps}>
        <SelectRootSlot
          {...api.behavior}
          positioning={{ gutter: 4 }}
          collection={collection}
          value={selection.primitiveValue}
          onValueChange={(d) => {
            const next = toSingleSelection(d.value)
            setLocal(next)
            props.onValueChange?.(next)
            setTimeout(sync, 0)
          }}
        >
          <Parts.Label>{props.label}</Parts.Label>
          <Parts.Control>
            <Parts.Trigger
              data-placeholder-shown={value ? undefined : ""}
              aria-describedby={describedBy}
              aria-required={api.accessibility.required}
            >
              <Parts.ValueText>
                <span>
                  {props.options.find((option) => option.value === value)
                    ?.label ??
                    props.placeholder ??
                    "Choose an option"}
                </span>
              </Parts.ValueText>
              <Parts.Indicator>
                <span aria-hidden="true">⌄</span>
              </Parts.Indicator>
            </Parts.Trigger>
          </Parts.Control>
          {api.text.hasDescription && (
            <Parts.Description id={descriptionId}>
              {props.description}
            </Parts.Description>
          )}
          <Parts.Positioner>
            <Parts.Content
              aria-describedby={
                props.options.length === 0 ? emptyId : undefined
              }
            >
              {props.options.map((option) => (
                <Parts.Item key={option.value} item={option}>
                  <Parts.ItemText>{option.label}</Parts.ItemText>
                  <Parts.ItemIndicator>
                    <span aria-hidden="true">✓</span>
                  </Parts.ItemIndicator>
                </Parts.Item>
              ))}
            </Parts.Content>
            {props.options.length === 0 && (
              <EmptyMessage
                id={emptyId}
                message={props.emptyMessage ?? "No options available"}
              />
            )}
          </Parts.Positioner>
          <HiddenSelect
            value={value}
            options={props.options}
            describedBy={describedBy}
          />
        </SelectRootSlot>
        {props.error && <Parts.Error id={errorId}>{props.error}</Parts.Error>}
      </div>
    </SelectRecipeProvider>
  )
}
