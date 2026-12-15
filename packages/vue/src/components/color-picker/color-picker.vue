<script setup lang="ts">
import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { computed, ref, shallowRef, useId, watch, watchEffect } from "vue"
import { ColorPicker as Primitive, parseColor } from "@destyler-kit/vue"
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

defineOptions({ inheritAttrs: false })
const props =
  defineProps<Omit<ColorPickerProps, "onValueChange" | "onActiveChange">>()
const emit = defineEmits<{
  "update:value": [hex: string]
  valueChange: [hex: string]
  activeChange: [hex: string]
}>()
const local = ref(initialColor(props.defaultValue, props.showAlpha))
const model = computed(() => colorPickerModel(props, local.value))
const open = ref(false)
const edited = ref(false)
const draft = shallowRef(parseColor(model.value.color || "#000000"))
const selected = computed(() =>
  open.value ? draft.value : parseColor(model.value.color || "#000000"),
)
const hex = computed(() => colorHex(selected.value, props.showAlpha))
const empty = computed(() =>
  open.value ? !model.value.color && !edited.value : !model.value.color,
)
const id = useId()
const input = ref<HTMLInputElement>()
watchEffect(() => {
  const value = open.value && !empty.value ? hex.value : model.value.color
  if (input.value) input.value.value = value
})

watch(
  () => model.value.color,
  (color) => {
    draft.value = parseColor(color || "#000000")
    edited.value = false
  },
)
watch(
  () => props.disabled,
  (disabled) => {
    if (disabled) open.value = false
  },
)

watchEffect((onCleanup) => {
  if (open.value && input.value)
    onCleanup(
      watchColorPickerOutside(input.value, () => {
        open.value = false
      }),
    )
})

const slot = (name: ColorPickerSlot, fallback?: string) =>
  resolveSlotClass(props.slotProps, name, fallback)
function update(next: ReturnType<typeof parseColor>) {
  if (props.disabled) return
  draft.value = next
  edited.value = true
  emit("activeChange", colorHex(next, props.showAlpha))
}
function changeOpen(next: boolean) {
  if (next && props.disabled) return
  draft.value = parseColor(model.value.color || "#000000")
  edited.value = false
  open.value = next
}
function commit(next: string) {
  if (!props.disabled && next !== model.value.color) {
    if (props.value === undefined) local.value = next
    emit("update:value", next)
    emit("valueChange", next)
  }
  open.value = false
  edited.value = false
  restoreColorPickerFocus(input.value)
}
function readInput() {
  if (!open.value) return model.value.color
  if (empty.value && !input.value?.value.trim()) return ""
  const next = draftHex(input.value?.value ?? "", hex.value, props.showAlpha)
  if (input.value) input.value.value = next
  if (next !== hex.value || empty.value) update(parseColor(next))
  return next
}
function onEscape(event: KeyboardEvent) {
  if (event.key !== "Escape" || event.isComposing) return
  event.preventDefault()
  event.stopPropagation()
  changeOpen(false)
  restoreColorPickerFocus(input.value)
}
function onKeyDown(event: KeyboardEvent) {
  if (event.key === "Enter" && !event.isComposing) {
    event.preventDefault()
    readInput()
  }
}
</script>

<template>
  <Primitive.Root
    v-bind="resolveRecipeApi('color-picker', props)"
    :class="slot('root', 'rd-component rd-color-picker')"
    :model-value="selected"
    :disabled="props.disabled"
    :ids="{ trigger: id, label: id + '-label' }"
    format="hsba"
    :open="open"
    :close-on-select="false"
    :positioning="{ placement: 'bottom', gutter: 0 }"
    :initial-focus-el="() => input ?? null"
    @open-change="({ open }) => changeOpen(open)"
    @value-change="({ value }) => update(value)"
  >
    <label :id="id + '-label'" :class="slot('label')" :for="id">{{
      model.label
    }}</label>
    <Primitive.Control :class="slot('control')">
      <Primitive.Trigger
        :class="slot('trigger')"
        aria-haspopup="dialog"
        :aria-expanded="open"
      >
        <span
          data-rd-slot="color-picker-swatch-frame"
          :class="slot('swatchFrame')"
          :data-alpha="props.showAlpha ? '' : undefined"
        >
          <Primitive.ValueSwatch
            :class="slot('valueSwatch')"
            aria-hidden="true"
            :data-empty="empty ? '' : undefined"
          >
            <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
              <path
                :d="empty ? 'M4 4l8 8M12 4l-8 8' : 'm4 6 4 4 4-4'"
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
    <Primitive.Positioner :class="slot('positioner')">
      <Primitive.Content
        :class="slot('content')"
        role="dialog"
        :aria-label="model.label + ' color panel'"
        @keydown="onEscape"
      >
        <div data-rd-slot="color-picker-panel" :class="slot('panel')">
          <Primitive.Area
            :class="slot('area')"
            x-channel="saturation"
            y-channel="brightness"
          >
            <Primitive.AreaBackground :class="slot('areaBackground')" />
            <Primitive.AreaThumb :class="slot('areaThumb')" />
          </Primitive.Area>
          <Primitive.ChannelSlider
            :class="slot('hueSlider')"
            channel="hue"
            orientation="vertical"
          >
            <Primitive.ChannelSliderTrack :class="slot('channelSliderTrack')" />
            <Primitive.ChannelSliderThumb :class="slot('channelSliderThumb')" />
          </Primitive.ChannelSlider>
        </div>
        <Primitive.ChannelSlider
          v-if="props.showAlpha"
          :class="slot('alphaSlider')"
          channel="alpha"
        >
          <Primitive.ChannelSliderTrack :class="slot('channelSliderTrack')" />
          <Primitive.ChannelSliderThumb :class="slot('channelSliderThumb')" />
        </Primitive.ChannelSlider>
        <Primitive.SwatchGroup
          v-if="model.presets.length"
          :class="slot('swatchGroup')"
          aria-label="Preset colors"
        >
          <Primitive.SwatchTrigger
            v-for="preset in model.presets"
            :key="preset"
            :class="slot('swatchTrigger')"
            :value="preset"
            :aria-label="`Select ${preset}`"
            :aria-pressed="
              colorHex(parseColor(preset), props.showAlpha) === hex
            "
          />
        </Primitive.SwatchGroup>
        <div data-rd-slot="color-picker-footer" :class="slot('footer')">
          <input
            ref="input"
            :class="slot('input', 'rd-color-hex')"
            :aria-label="model.label + ' hex value'"
            type="text"
            :value="empty ? '' : hex"
            autocomplete="off"
            :spellcheck="false"
            @blur="readInput"
            @keydown="onKeyDown"
          />
          <div data-rd-slot="color-picker-actions" :class="slot('actions')">
            <button
              v-if="props.clearable !== false"
              type="button"
              data-rd-slot="color-picker-clear-trigger"
              :class="slot('clearTrigger')"
              @click="commit('')"
            >
              Clear
            </button>
            <button
              type="button"
              data-rd-slot="color-picker-confirm-trigger"
              :class="slot('confirmTrigger')"
              @click="commit(readInput())"
            >
              OK
            </button>
          </div>
        </div>
      </Primitive.Content>
    </Primitive.Positioner>
  </Primitive.Root>
</template>
