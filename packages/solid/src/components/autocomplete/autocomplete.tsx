import {
  createEffect,
  createSignal,
  createUniqueId,
  For,
  onCleanup,
  Show,
  untrack,
} from "solid-js"
import { createSlotRecipe } from "../../styled-system/create-slot-recipe"
import type { RecipeSlot } from "../../styled-system/recipe-contract"
import {
  autocompleteStatus,
  createAutocomplete,
  initialAutocomplete,
} from "./model"
import {
  autocompletePositionStyles,
  type AutocompletePosition,
} from "./position"
import type { AutocompleteProps } from "./types"

export function Autocomplete(props: AutocompleteProps) {
  const id = createUniqueId() + "-autocomplete"
  const listId = id + "-list"
  const [state, setState] = createSignal(
    initialAutocomplete(props.defaultValue),
  )
  const [position, setPosition] = createSignal<AutocompletePosition>()
  const controller = createAutocomplete(
    () => props,
    state,
    setState,
    setPosition,
  )
  onCleanup(controller.dispose)
  createEffect(() => {
    if (props.disabled || props.readOnly) untrack(controller.unavailable)
  })
  createEffect(() => {
    const value = props.value
    untrack(() => controller.synchronize(value))
  })
  const recipe = createSlotRecipe(
    "autocomplete",
    props,
    "rd-component rd-autocomplete",
  )
  const part = (slot: RecipeSlot<"autocomplete">) => ({
    "data-scope": "autocomplete",
    "data-part": slot.replace(/[A-Z]/g, (char) => "-" + char.toLowerCase()),
    get class() {
      return recipe.slotClass(slot)
    },
  })
  const message = () => autocompleteStatus(state(), props)
  const open = () =>
    !props.disabled &&
    !props.readOnly &&
    (state().phase === "ready" || message() !== undefined)

  return (
    <div ref={(node) => recipe.ref(node)} {...recipe.rootProps()}>
      <div {...part("root")}>
        <label {...part("label")} for={id}>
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
              aria-expanded={open()}
              aria-controls={open() ? listId : undefined}
              aria-activedescendant={
                open() && state().active >= 0
                  ? listId + "-" + state().active
                  : undefined
              }
              aria-describedby={
                props.description ? id + "-description" : undefined
              }
              autocomplete="off"
              spellcheck={false}
              name={props.name}
              required={props.required}
              disabled={props.disabled}
              readOnly={props.readOnly}
              placeholder={props.placeholder}
              value={state().composing ?? props.value ?? state().local}
              onFocus={(e) => controller.focus(e.currentTarget)}
              onBlur={controller.blur}
              onInput={(e) =>
                controller.input(e.currentTarget.value, e.isComposing)
              }
              on:keydown={(e) =>
                controller.key(e, e.currentTarget, e.isComposing)
              }
              onCompositionStart={controller.compositionStart}
              onCompositionEnd={(e) =>
                controller.compositionEnd(e.currentTarget.value)
              }
            />
          </div>
          <Show when={open()}>
            <div
              {...part("positioner")}
              data-placement={position()?.side}
              data-position-strategy={position()?.strategy}
              style={autocompletePositionStyles(position())}
            >
              <div
                {...part("content")}
                id={listId}
                role="listbox"
                aria-label={props.label}
                data-placement={position()?.side}
                data-state="open"
                aria-busy={state().phase === "loading"}
                data-empty={message() !== undefined ? "" : undefined}
              >
                <For each={state().items}>
                  {(row, index) => (
                    <div
                      {...part("item")}
                      id={listId + "-" + index()}
                      role="option"
                      aria-selected={state().active === index()}
                      aria-disabled={row.disabled || undefined}
                      data-highlighted={
                        state().active === index() ? "" : undefined
                      }
                      data-disabled={row.disabled ? "" : undefined}
                      onMouseDown={(event) => event.preventDefault()}
                      onPointerMove={() => controller.hover(index())}
                      onClick={() => controller.choose(index())}
                    >
                      <span {...part("itemText")}>
                        {row.label ?? row.value}
                      </span>
                    </div>
                  )}
                </For>
              </div>
              <Show when={message() !== undefined}>
                <p {...part("empty")} role="status" data-state="open">
                  {message()}
                </p>
              </Show>
            </div>
          </Show>
        </div>
        <Show when={props.description}>
          <p {...part("description")} id={id + "-description"}>
            {props.description}
          </p>
        </Show>
      </div>
    </div>
  )
}
