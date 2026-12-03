import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { createMemo } from 'solid-js';
import { useEdit } from '@destyler-kit/solid/edit';
import { createEditInput, editNativeHandlers, editOptions, editPresentation } from './model'
import type { EditProps } from './types';

export function Edit(props: EditProps) {
  const input = createEditInput();
  const options = createMemo(() => editOptions(props));
  const api = useEdit({
    get defaultValue() { return options().defaultValue; },
    get maxLength() { return options().maxLength; },
    get placeholder() { return options().placeholder; },
    get translations() { return options().translations; },
    get disabled() { return props.disabled; },
    activationMode: 'dblclick', submitMode: 'none', selectOnFocus: false,
    onEditChange: input.reset, onInteractOutside: input.interactOutside, finalFocusEl: input.finalFocus, onValueCommit: ({ value }) => props.onValueCommit?.(value),
  });

  return (
    <div {...api().getRootProps()} {...resolveRecipeApi('edit', props)} class={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-edit')}>
      <label class={resolveSlotClass(props.slotProps, 'label')} {...api().getLabelProps()}>{props.label}</label>
      <div class={resolveSlotClass(props.slotProps, 'area')} {...api().getAreaProps()}>
        <span class={resolveSlotClass(props.slotProps, 'preview')} {...editPresentation(api().getPreviewProps())}>{api().valueText}</span>
        <input class={resolveSlotClass(props.slotProps, 'input')} {...editNativeHandlers(api().getInputProps())} type="text"
          onInput={event => input.input(api(), event.currentTarget, event.isComposing)}
          onCompositionStart={input.startComposition}
          onCompositionEnd={event => input.endComposition(api(), event.currentTarget)}
          onKeyDown={event => input.key(api(), event.currentTarget, event, event.isComposing)} />
      </div>
      <div class={resolveSlotClass(props.slotProps, 'control')} {...api().getControlProps()}>
        <button class={resolveSlotClass(props.slotProps, 'editTrigger')} {...api().getEditTriggerProps()}>Edit</button>
        <button class={resolveSlotClass(props.slotProps, 'submitTrigger')} {...editNativeHandlers(api().getSubmitTriggerProps())} onClick={() => input.save(api())}>Save</button>
        <button class={resolveSlotClass(props.slotProps, 'cancelTrigger')} {...api().getCancelTriggerProps()}>Cancel</button>
      </div>
    </div>
  );
}
