<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, useId, watch } from "vue"
import { useSlotRecipe } from "../../styled-system/use-slot-recipe"
import type { RecipeSlot } from "../../styled-system/recipe-contract"
import { autocompleteStatus, createAutocomplete, initialAutocomplete } from "./model"
import type { AutocompleteProps, AutocompleteSuggestion } from "./types"

const props = withDefaults(defineProps<Omit<AutocompleteProps, "onValueChange" | "onSelect">>(), { openOnFocus: true })
const emit = defineEmits<{
  "update:value": [value: string]
  valueChange: [value: string]
  select: [suggestion: AutocompleteSuggestion]
}>()
const id = useId() + "-autocomplete"
const listId = id + "-list"
const state = shallowRef(initialAutocomplete(props.defaultValue))
const controller = createAutocomplete(() => ({
  ...props, onValueChange(value) { emit("update:value", value); emit("valueChange", value) },
  onSelect(row) { emit("select", row) },
}), () => state.value, next => { state.value = next })
onBeforeUnmount(controller.dispose)
watch(() => props.disabled || props.readOnly, unavailable => {
  if (unavailable) controller.unavailable()
})
watch(() => props.value, controller.synchronize)
const { element, root, slotClass } = useSlotRecipe("autocomplete", props, "rd-component rd-autocomplete")
const part = (slot: RecipeSlot<"autocomplete">) => ({
  "data-scope": "autocomplete",
  "data-part": slot.replace(/[A-Z]/g, char => "-" + char.toLowerCase()),
  class: slotClass(slot),
})
const message = computed(() => autocompleteStatus(state.value, props))
const open = computed(() => !props.disabled && !props.readOnly && (state.value.phase === "ready" || message.value !== undefined))
const placement = ref<"top" | "bottom">("bottom")
function focus(input: HTMLInputElement) {
  const { top, bottom } = input.getBoundingClientRect()
  const below = (input.ownerDocument.defaultView?.innerHeight ?? 0) - bottom
  placement.value = below < 190 && top > below ? "top" : "bottom"
  controller.focus(input)
}
</script>

<template>
  <div ref="element" :class="root.className" v-bind="{ ...root.attributes, ...root.recipe }">
    <div v-bind="part('root')">
      <label v-bind="part('label')" :for="id">{{ label }}</label>
      <div v-bind="part('anchor')">
        <div v-bind="part('control')" :data-disabled="disabled ? '' : undefined">
          <input v-bind="part('input')" :id="id" role="combobox" aria-autocomplete="list"
            :aria-expanded="open" :aria-controls="open ? listId : undefined"
            :aria-activedescendant="open && state.active >= 0 ? listId + '-' + state.active : undefined"
            :aria-describedby="description ? id + '-description' : undefined"
            autocomplete="off" spellcheck="false" :name="name" :required="required"
            :disabled="disabled" :readonly="readOnly" :placeholder="placeholder"
            :value="state.composing ?? value ?? state.local"
            @focus="focus($event.currentTarget as HTMLInputElement)" @blur="controller.blur"
            @input="controller.input(($event.currentTarget as HTMLInputElement).value, ($event as InputEvent).isComposing)"
            @keydown="controller.key($event, $event.currentTarget as HTMLInputElement, $event.isComposing)"
            @compositionstart="controller.compositionStart"
            @compositionend="controller.compositionEnd(($event.currentTarget as HTMLInputElement).value)"
          />
        </div>
        <div v-if="open" v-bind="part('positioner')" :data-placement="placement">
          <div v-bind="part('content')" :id="listId" role="listbox" :aria-label="label"
            :data-placement="placement" data-state="open" :aria-busy="state.phase === 'loading'"
            :data-empty="message !== undefined ? '' : undefined">
            <div v-for="(row, index) in state.items" :key="index" v-bind="part('item')"
              :id="listId + '-' + index" role="option" :aria-selected="state.active === index"
              :aria-disabled="row.disabled || undefined"
              :data-highlighted="state.active === index ? '' : undefined"
              :data-disabled="row.disabled ? '' : undefined"
              @mousedown.prevent @pointermove="controller.hover(index)" @click="controller.choose(index)">
              <span v-bind="part('itemText')">{{ row.label ?? row.value }}</span>
            </div>
          </div>
          <p v-if="message !== undefined" v-bind="part('empty')" role="status" data-state="open">{{ message }}</p>
        </div>
      </div>
      <p v-if="description" v-bind="part('description')" :id="id + '-description'">{{ description }}</p>
    </div>
  </div>
</template>
