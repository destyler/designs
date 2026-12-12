import { useEffect, useId, useLayoutEffect, useRef, useState } from "react"
import { useSlotRecipe } from "../../styled-system/use-slot-recipe"
import type { RecipeSlot } from "../../styled-system/recipe-contract"
import {
  autocompleteStatus,
  createAutocomplete,
  initialAutocomplete,
} from "./model"
import type { AutocompleteProps } from "./types"

export function Autocomplete(props: AutocompleteProps) {
  const id = useId() + "-autocomplete"
  const listId = id + "-list"
  const [state, setState] = useState(() =>
    initialAutocomplete(props.defaultValue),
  )
  const snapshot = useRef(state)
  const options = useRef(props)
  useLayoutEffect(() => {
    options.current = props
  })
  const [controller] = useState(() =>
    createAutocomplete(
      () => options.current,
      () => snapshot.current,
      (next) => {
        snapshot.current = next
        setState(next)
      },
    ),
  )
  useEffect(() => controller.dispose, [controller])
  useEffect(() => {
    if (props.disabled || props.readOnly) controller.unavailable()
  }, [controller, props.disabled, props.readOnly])
  useEffect(
    () => controller.synchronize(props.value),
    [controller, props.value],
  )
  const { element, rootProps, slotClass } = useSlotRecipe(
    "autocomplete",
    props,
    "rd-component rd-autocomplete",
  )
  const part = (slot: RecipeSlot<"autocomplete">) => ({
    "data-scope": "autocomplete",
    "data-part": slot.replace(/[A-Z]/g, (char) => "-" + char.toLowerCase()),
    className: slotClass(slot),
  })
  const message = autocompleteStatus(state, props)
  const open =
    !props.disabled &&
    !props.readOnly &&
    (state.phase === "ready" || message !== undefined)
  const [placement, setPlacement] = useState<"top" | "bottom">("bottom")
  function focus(input: HTMLInputElement) {
    const { top, bottom } = input.getBoundingClientRect()
    const below = (input.ownerDocument.defaultView?.innerHeight ?? 0) - bottom
    setPlacement(below < 190 && top > below ? "top" : "bottom")
    controller.focus(input)
  }

  return (
    <div ref={element} {...rootProps}>
      <div {...part("root")}>
        <label {...part("label")} htmlFor={id}>
          {props.label}
        </label>
        <div {...part("anchor")}>
          <div
            {...part("control")}
            data-disabled={props.disabled ? "" : undefined}
          >
            <input
              {...part("input")}
              id={id}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={open}
              aria-controls={open ? listId : undefined}
              aria-activedescendant={
                open && state.active >= 0
                  ? listId + "-" + state.active
                  : undefined
              }
              aria-describedby={
                props.description ? id + "-description" : undefined
              }
              autoComplete="off"
              spellCheck={false}
              name={props.name}
              required={props.required}
              disabled={props.disabled}
              readOnly={props.readOnly}
              placeholder={props.placeholder}
              value={state.composing ?? props.value ?? state.local}
              onFocus={(e) => focus(e.currentTarget)}
              onBlur={controller.blur}
              onChange={(e) =>
                controller.input(
                  e.currentTarget.value,
                  "isComposing" in e.nativeEvent &&
                    e.nativeEvent.isComposing === true,
                )
              }
              onKeyDown={(e) =>
                controller.key(e, e.currentTarget, e.nativeEvent.isComposing)
              }
              onCompositionStart={controller.compositionStart}
              onCompositionEnd={(e) =>
                controller.compositionEnd(e.currentTarget.value)
              }
            />
          </div>
          {open && (
            <div {...part("positioner")} data-placement={placement}>
              <div
                {...part("content")}
                id={listId}
                role="listbox"
                aria-label={props.label}
                data-placement={placement}
                data-state="open"
                aria-busy={state.phase === "loading"}
                data-empty={message !== undefined ? "" : undefined}
              >
                {state.items.map((row, index) => (
                  <div
                    {...part("item")}
                    key={index}
                    id={listId + "-" + index}
                    role="option"
                    aria-selected={state.active === index}
                    aria-disabled={row.disabled || undefined}
                    data-highlighted={state.active === index ? "" : undefined}
                    data-disabled={row.disabled ? "" : undefined}
                    onMouseDown={(event) => event.preventDefault()}
                    onPointerMove={() => controller.hover(index)}
                    onClick={() => controller.choose(index)}
                  >
                    <span {...part("itemText")}>{row.label ?? row.value}</span>
                  </div>
                ))}
              </div>
              {message !== undefined && (
                <p {...part("empty")} role="status" data-state="open">
                  {message}
                </p>
              )}
            </div>
          )}
        </div>
        {props.description && (
          <p {...part("description")} id={id + "-description"}>
            {props.description}
          </p>
        )}
      </div>
    </div>
  )
}
