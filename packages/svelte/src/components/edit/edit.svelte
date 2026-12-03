<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import { useEdit } from '@destyler-kit/svelte/edit';
  import { createEditInput, editNativeHandlers, editOptions, editPresentation, isComposingEditInput } from './model.js'
import type { EditProps } from './types.js';

  const props: EditProps = $props();
  const id = $props.id();
  const input = createEditInput();
  const api = useEdit(() => ({ id, ...editOptions(props), disabled: props.disabled, onEditChange: input.reset,
    onInteractOutside: input.interactOutside, finalFocusEl: input.finalFocus, onValueCommit: ({ value }) => props.onValueCommit?.(value) }));
</script>

<div {...api().getRootProps()} {...resolveRecipeApi('edit', props)} class={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-edit')}>
  <label class={resolveSlotClass(props.slotProps, 'label')} {...api().getLabelProps()}>{props.label}</label>
  <div class={resolveSlotClass(props.slotProps, 'area')} {...api().getAreaProps()}>
    <span class={resolveSlotClass(props.slotProps, 'preview')} {...editPresentation(api().getPreviewProps())}>{api().valueText}</span>
    <input class={resolveSlotClass(props.slotProps, 'input')} {...editNativeHandlers(api().getInputProps())} type="text"
      oninput={event => input.input(api(), event.currentTarget, isComposingEditInput(event))}
      oncompositionstart={input.startComposition}
      oncompositionend={event => input.endComposition(api(), event.currentTarget)}
      onkeydown={event => input.key(api(), event.currentTarget, event, event.isComposing)} />
  </div>
  <div class={resolveSlotClass(props.slotProps, 'control')} {...api().getControlProps()}>
    <button class={resolveSlotClass(props.slotProps, 'editTrigger')} {...api().getEditTriggerProps()}>Edit</button>
    <button class={resolveSlotClass(props.slotProps, 'submitTrigger')} {...editNativeHandlers(api().getSubmitTriggerProps())} onclick={() => input.save(api())}>Save</button>
    <button class={resolveSlotClass(props.slotProps, 'cancelTrigger')} {...api().getCancelTriggerProps()}>Cancel</button>
  </div>
</div>
