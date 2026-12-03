"use client"

import {
  resolveFieldApi,
  resolveSingleSelection,
  toSingleSelection,
} from "../../../../shared/component-api"
import { validateAccessibleText } from "../../../../shared/accessible-text"
import type { SelectProps } from "../../../../shared/types"
import { HiddenSelect } from "./hidden-select"
import { validateSelectOptions } from "../../../../shared/select-options"
import { useState, useId, useEffect, useRef } from "react"
import {
  Select as Primitive,
  useFieldContext,
  createListCollection,
} from "@destyler-kit/react"
import { useSlotRecipe } from "../../styled-system/use-slot-recipe"
import { useNativeControlRef } from "../../hooks/use-component-refs"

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
  const {
    element: container,
    rootProps,
    slotClass,
  } = useSlotRecipe("select", props)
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
    <div ref={container} {...rootProps}>
      <Primitive.Root
        className={slotClass("root")}
        {...api.behavior}
        collection={collection}
        value={selection.primitiveValue}
        onValueChange={(d) => {
          const next = toSingleSelection(d.value)
          setLocal(next)
          props.onValueChange?.(next)
          setTimeout(sync, 0)
        }}
      >
        <Primitive.Label className={slotClass("label")}>
          {props.label}
        </Primitive.Label>
        <Primitive.Control className={slotClass("control")}>
          <Primitive.Trigger
            className={slotClass("trigger")}
            data-placeholder-shown={value ? undefined : ""}
            aria-describedby={describedBy}
            aria-required={api.accessibility.required}
          >
            <Primitive.ValueText className={slotClass("valueText")}>
              <span>
                {props.options.find((option) => option.value === value)
                  ?.label ??
                  props.placeholder ??
                  "Choose an option"}
              </span>
            </Primitive.ValueText>
            <Primitive.Indicator className={slotClass("indicator")}>
              <span aria-hidden="true">⌄</span>
            </Primitive.Indicator>
          </Primitive.Trigger>
        </Primitive.Control>
        {api.text.hasDescription && (
          <p
            id={descriptionId}
            className={slotClass("description", "rd-description")}
          >
            {props.description}
          </p>
        )}
        {props.options.length === 0 && (
          <p className={slotClass("empty", "rd-empty")} id={emptyId}>
            {props.emptyMessage ?? "No options available"}
          </p>
        )}
        <Primitive.Positioner className={slotClass("positioner")}>
          <Primitive.Content className={slotClass("content")}>
            {props.options.map((option) => (
              <Primitive.Item
                className={slotClass("item")}
                key={option.value}
                item={option}
              >
                <Primitive.ItemText className={slotClass("itemText")}>
                  {option.label}
                </Primitive.ItemText>
                <Primitive.ItemIndicator className={slotClass("itemIndicator")}>
                  <span aria-hidden="true">✓</span>
                </Primitive.ItemIndicator>
              </Primitive.Item>
            ))}
          </Primitive.Content>
        </Primitive.Positioner>
        <HiddenSelect
          value={value}
          options={props.options}
          describedBy={describedBy}
        />
      </Primitive.Root>
      {props.error && (
        <p id={errorId} className={slotClass("error", "rd-error")}>
          {props.error}
        </p>
      )}
    </div>
  )
}
