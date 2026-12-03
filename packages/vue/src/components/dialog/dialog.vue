<script setup lang="ts">
import { useSlotRecipe } from "../../styled-system/use-slot-recipe"
import { useNativeControlRef } from "../../hooks/use-component-refs"
import type { DialogProps } from "../../../../shared/types"
import { validateAccessibleText } from "../../../../shared/accessible-text"
import { ref, computed, useId } from "vue"
import { Dialog } from "@destyler-kit/vue"
const props = withDefaults(defineProps<Omit<DialogProps, "onOpenChange">>(), {
  open: undefined,
})
const emit = defineEmits<{
  "update:open": [value: boolean]
  openChange: [value: boolean]
}>()
const { element, root, slotClass } = useSlotRecipe("dialog", props)
useNativeControlRef("dialog", () => props.triggerRef, element)
const local = ref(props.defaultOpen ?? false)
// Own the optional description link; primitive presence detection runs only on open.
const descriptionId = useId()
const current = computed(() => props.open ?? local.value)
function change(value: boolean) {
  local.value = value
  emit("update:open", value)
  emit("openChange", value)
}
function validateText() {
  validateAccessibleText(props.trigger, "Dialog", "trigger")
  validateAccessibleText(props.title, "Dialog", "title")
  validateAccessibleText(props.closeLabel ?? "Close", "Dialog", "closeLabel")
  return undefined
}
</script>
<template>
  <div
    ref="element"
    :class="[validateText(), root.className]"
    v-bind="{ ...root.attributes, ...root.recipe }"
  >
    <Dialog.Root :open="current" @open-change="change($event.open)">
      <Dialog.Trigger :class="slotClass('trigger', 'rd-button')">{{
        trigger
      }}</Dialog.Trigger
      ><Dialog.Backdrop :class="slotClass('backdrop')" /><Dialog.Positioner
        :class="slotClass('positioner')"
        ><Dialog.Content
          :class="slotClass('content')"
          :aria-describedby="description ? descriptionId : undefined"
        >
          <Dialog.Title :class="slotClass('title')">{{ title }}</Dialog.Title
          ><Dialog.Description
            :class="slotClass('description')"
            v-if="description"
            :id="descriptionId"
            >{{ description }}</Dialog.Description
          >
          <div :class="slotClass('body', 'rd-dialog-body')"><slot /></div>
          <Dialog.CloseTrigger
            :class="slotClass('closeTrigger', 'rd-button')"
            >{{ closeLabel ?? "Close" }}</Dialog.CloseTrigger
          >
        </Dialog.Content></Dialog.Positioner
      >
    </Dialog.Root>
  </div>
</template>
