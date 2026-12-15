import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import {
  createMemo,
  createSignal,
  createUniqueId,
  createEffect,
  on,
  onCleanup,
  For,
} from "solid-js"
import {
  ColorPicker as Primitive,
  parseColor,
} from "@destyler-kit/solid/color-picker"
import {
  colorPickerModel,
  colorHex,
  draftHex,
  initialColor,
  watchColorPickerOutside,
  restoreColorPickerFocus,
} from "./model"
import type { ColorPickerProps } from "./types"
import type { ColorPickerSlot } from "../../styled-system/recipe-contract"

export function ColorPicker(props: ColorPickerProps) {
  const [local, setLocal] = createSignal(
    initialColor(props.defaultValue, props.showAlpha),
  )
  const model = createMemo(() => colorPickerModel(props, local()))
  const [open, setOpen] = createSignal(false)
  const [draft, setDraft] = createSignal(parseColor(model().color || "#000000"))
  const [edited, setEdited] = createSignal(false)
  const id = createUniqueId()
  let input: HTMLInputElement | undefined
  const selected = createMemo(() =>
    open() ? draft() : parseColor(model().color || "#000000"),
  )
  const hex = createMemo(() => colorHex(selected(), props.showAlpha))
  const empty = createMemo(() =>
    open() ? !model().color && !edited() : !model().color,
  )
  createEffect(() => {
    const value = open() && !empty() ? hex() : model().color
    if (input) input.value = value
  })

  createEffect(
    on(
      () => model().color,
      (color) => {
        setDraft(parseColor(color || "#000000"))
        setEdited(false)
      },
    ),
  )
  createEffect(() => {
    if (props.disabled) setOpen(false)
  })

  createEffect(() => {
    if (open() && input)
      onCleanup(watchColorPickerOutside(input, () => setOpen(false)))
  })

  const slot = (name: ColorPickerSlot, fallback?: string) =>
    resolveSlotClass(props.slotProps, name, fallback)
  function update(next: ReturnType<typeof parseColor>) {
    if (props.disabled) return
    setDraft(next)
    setEdited(true)
    props.onActiveChange?.(colorHex(next, props.showAlpha))
  }
  function changeOpen(next: boolean) {
    if (next && props.disabled) return
    setDraft(parseColor(model().color || "#000000"))
    setEdited(false)
    setOpen(next)
  }
  function commit(next: string) {
    if (!props.disabled && next !== model().color) {
      if (props.value === undefined) setLocal(next)
      props.onValueChange?.(next)
    }
    setOpen(false)
    setEdited(false)
    restoreColorPickerFocus(input)
  }
  function readInput() {
    if (!open()) return model().color
    if (empty() && !input?.value.trim()) return ""
    const next = draftHex(input?.value ?? "", hex(), props.showAlpha)
    if (input) input.value = next
    if (next !== hex() || empty()) update(parseColor(next))
    return next
  }

  function onEscape(event: KeyboardEvent) {
    if (event.key !== "Escape" || event.isComposing) return
    event.preventDefault()
    event.stopPropagation()
    changeOpen(false)
    restoreColorPickerFocus(input)
  }

  return (
    <Primitive.Root
      {...resolveRecipeApi("color-picker", props)}
      class={slot("root", "rd-component rd-color-picker")}
      value={selected()}
      disabled={props.disabled}
      ids={{ trigger: id, label: id + "-label" }}
      format="hsba"
      open={open()}
      closeOnSelect={false}
      positioning={{ placement: "bottom", gutter: 0 }}
      initialFocusEl={() => input ?? null}
      onOpenChange={({ open }) => changeOpen(open)}
      onValueChange={({ value }) => update(value)}
    >
      <label id={id + "-label"} class={slot("label")} for={id}>
        {model().label}
      </label>
      <Primitive.Control class={slot("control")}>
        <Primitive.Trigger
          class={slot("trigger")}
          aria-haspopup="dialog"
          aria-expanded={open()}
        >
          <span
            data-rd-slot="color-picker-swatch-frame"
            class={slot("swatchFrame")}
            data-alpha={props.showAlpha ? "" : undefined}
          >
            <Primitive.ValueSwatch
              class={slot("valueSwatch")}
              aria-hidden="true"
              data-empty={empty() ? "" : undefined}
            >
              <svg
                viewBox="0 0 16 16"
                width="12"
                height="12"
                aria-hidden="true"
              >
                <path
                  d={empty() ? "M4 4l8 8M12 4l-8 8" : "m4 6 4 4 4-4"}
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </Primitive.ValueSwatch>
          </span>
        </Primitive.Trigger>
      </Primitive.Control>
      <Primitive.Positioner class={slot("positioner")}>
        <Primitive.Content
          class={slot("content")}
          role="dialog"
          aria-label={model().label + " color panel"}
          onKeyDown={onEscape}
        >
          <div data-rd-slot="color-picker-panel" class={slot("panel")}>
            <Primitive.Area
              class={slot("area")}
              xChannel="saturation"
              yChannel="brightness"
            >
              <Primitive.AreaBackground class={slot("areaBackground")} />
              <Primitive.AreaThumb class={slot("areaThumb")} />
            </Primitive.Area>
            <Primitive.ChannelSlider
              class={slot("hueSlider")}
              channel="hue"
              orientation="vertical"
            >
              <Primitive.ChannelSliderTrack
                class={slot("channelSliderTrack")}
              />
              <Primitive.ChannelSliderThumb
                class={slot("channelSliderThumb")}
              />
            </Primitive.ChannelSlider>
          </div>
          {props.showAlpha && (
            <Primitive.ChannelSlider
              class={slot("alphaSlider")}
              channel="alpha"
            >
              <Primitive.ChannelSliderTrack
                class={slot("channelSliderTrack")}
              />
              <Primitive.ChannelSliderThumb
                class={slot("channelSliderThumb")}
              />
            </Primitive.ChannelSlider>
          )}
          {model().presets.length > 0 && (
            <Primitive.SwatchGroup
              class={slot("swatchGroup")}
              aria-label="Preset colors"
            >
              <For each={model().presets}>
                {(preset) => (
                  <Primitive.SwatchTrigger
                    class={slot("swatchTrigger")}
                    value={preset}
                    aria-label={`Select ${preset}`}
                    aria-pressed={
                      colorHex(parseColor(preset), props.showAlpha) === hex()
                    }
                  />
                )}
              </For>
            </Primitive.SwatchGroup>
          )}
          <div data-rd-slot="color-picker-footer" class={slot("footer")}>
            <input
              ref={(element) => {
                input = element
              }}
              class={slot("input", "rd-color-hex")}
              aria-label={model().label + " hex value"}
              type="text"
              value={empty() ? "" : hex()}
              autocomplete="off"
              spellcheck={false}
              onBlur={readInput}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.isComposing) {
                  event.preventDefault()
                  readInput()
                }
              }}
            />
            <div data-rd-slot="color-picker-actions" class={slot("actions")}>
              {props.clearable !== false && (
                <button
                  type="button"
                  data-rd-slot="color-picker-clear-trigger"
                  class={slot("clearTrigger")}
                  onClick={() => commit("")}
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                data-rd-slot="color-picker-confirm-trigger"
                class={slot("confirmTrigger")}
                onClick={() => commit(readInput())}
              >
                OK
              </button>
            </div>
          </div>
        </Primitive.Content>
      </Primitive.Positioner>
    </Primitive.Root>
  )
}
