import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { useId, useLayoutEffect, useRef, useState } from "react"
import { ColorPicker as Primitive, parseColor } from "@destyler-kit/react"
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
  const [local, setLocal] = useState(() =>
    initialColor(props.defaultValue, props.showAlpha),
  )
  const { label, color, presets } = colorPickerModel(props, local)
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(() => parseColor(color || "#000000"))
  const [edited, setEdited] = useState(false)
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const selected = open ? draft : parseColor(color || "#000000")
  const hex = colorHex(selected, props.showAlpha)
  const empty = open ? !color && !edited : !color
  useLayoutEffect(() => {
    if (input.current) input.current.value = empty ? "" : hex
  }, [hex, empty, open])

  useLayoutEffect(() => {
    setDraft(parseColor(color || "#000000"))
    setEdited(false)
  }, [color])
  useLayoutEffect(() => {
    if (props.disabled) setOpen(false)
  }, [props.disabled])

  useLayoutEffect(() => {
    if (open && input.current)
      return watchColorPickerOutside(input.current, () => setOpen(false))
  }, [open])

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
    setDraft(parseColor(color || "#000000"))
    setEdited(false)
    setOpen(next)
  }
  function commit(next: string) {
    if (!props.disabled && next !== color) {
      if (props.value === undefined) setLocal(next)
      props.onValueChange?.(next)
    }
    setOpen(false)
    setEdited(false)
    restoreColorPickerFocus(input.current)
  }
  function readInput() {
    if (!open) return color
    if (empty && !input.current?.value.trim()) return ""
    const next = draftHex(input.current?.value ?? "", hex, props.showAlpha)
    if (input.current) input.current.value = next
    if (next !== hex || empty) update(parseColor(next))
    return next
  }

  function onEscape(event: React.KeyboardEvent) {
    if (event.key !== "Escape" || event.nativeEvent.isComposing) return
    event.preventDefault()
    event.stopPropagation()
    changeOpen(false)
    restoreColorPickerFocus(input.current)
  }

  return (
    <Primitive.Root
      {...resolveRecipeApi("color-picker", props)}
      className={slot("root", "rd-component rd-color-picker")}
      value={selected}
      disabled={props.disabled}
      ids={{ trigger: id, label: id + "-label" }}
      format="hsba"
      open={open}
      closeOnSelect={false}
      positioning={{ placement: "bottom", gutter: 0 }}
      initialFocusEl={() => input.current}
      onOpenChange={({ open }) => changeOpen(open)}
      onValueChange={({ value }) => update(value)}
    >
      <label id={id + "-label"} className={slot("label")} htmlFor={id}>
        {label}
      </label>
      <Primitive.Control className={slot("control")}>
        <Primitive.Trigger
          className={slot("trigger")}
          aria-haspopup="dialog"
          aria-expanded={open}
        >
          <span
            data-rd-slot="color-picker-swatch-frame"
            className={slot("swatchFrame")}
            data-alpha={props.showAlpha ? "" : undefined}
          >
            <Primitive.ValueSwatch
              className={slot("valueSwatch")}
              aria-hidden="true"
              data-empty={empty ? "" : undefined}
            >
              <svg
                viewBox="0 0 16 16"
                width="12"
                height="12"
                aria-hidden="true"
              >
                <path
                  d={empty ? "M4 4l8 8M12 4l-8 8" : "m4 6 4 4 4-4"}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Primitive.ValueSwatch>
          </span>
        </Primitive.Trigger>
      </Primitive.Control>
      <Primitive.Positioner className={slot("positioner")}>
        <Primitive.Content
          className={slot("content")}
          role="dialog"
          aria-label={label + " color panel"}
          onKeyDown={onEscape}
        >
          <div data-rd-slot="color-picker-panel" className={slot("panel")}>
            <Primitive.Area
              className={slot("area")}
              xChannel="saturation"
              yChannel="brightness"
            >
              <Primitive.AreaBackground className={slot("areaBackground")} />
              <Primitive.AreaThumb className={slot("areaThumb")} />
            </Primitive.Area>
            <Primitive.ChannelSlider
              className={slot("hueSlider")}
              channel="hue"
              orientation="vertical"
            >
              <Primitive.ChannelSliderTrack
                className={slot("channelSliderTrack")}
              />
              <Primitive.ChannelSliderThumb
                className={slot("channelSliderThumb")}
              />
            </Primitive.ChannelSlider>
          </div>
          {props.showAlpha && (
            <Primitive.ChannelSlider
              className={slot("alphaSlider")}
              channel="alpha"
            >
              <Primitive.ChannelSliderTrack
                className={slot("channelSliderTrack")}
              />
              <Primitive.ChannelSliderThumb
                className={slot("channelSliderThumb")}
              />
            </Primitive.ChannelSlider>
          )}
          {presets.length > 0 && (
            <Primitive.SwatchGroup
              className={slot("swatchGroup")}
              aria-label="Preset colors"
            >
              {presets.map((preset) => (
                <Primitive.SwatchTrigger
                  className={slot("swatchTrigger")}
                  key={preset}
                  value={preset}
                  aria-label={`Select ${preset}`}
                  aria-pressed={
                    colorHex(parseColor(preset), props.showAlpha) === hex
                  }
                />
              ))}
            </Primitive.SwatchGroup>
          )}
          <div data-rd-slot="color-picker-footer" className={slot("footer")}>
            <input
              ref={input}
              className={slot("input", "rd-color-hex")}
              aria-label={label + " hex value"}
              type="text"
              defaultValue={empty ? "" : hex}
              autoComplete="off"
              spellCheck={false}
              onBlur={readInput}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                  event.preventDefault()
                  readInput()
                }
              }}
            />
            <div
              data-rd-slot="color-picker-actions"
              className={slot("actions")}
            >
              {props.clearable !== false && (
                <button
                  type="button"
                  data-rd-slot="color-picker-clear-trigger"
                  className={slot("clearTrigger")}
                  onClick={() => commit("")}
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                data-rd-slot="color-picker-confirm-trigger"
                className={slot("confirmTrigger")}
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
