import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { useState } from 'react';
import { useEdit } from '@destyler-kit/react';
import { createEditInput, editNativeHandlers, editOptions, editPresentation, isComposingEditInput } from './model'
import type { EditProps } from './types';

export function Edit(props: EditProps) {
  const [input] = useState(createEditInput);
  const api = useEdit({ ...editOptions(props), disabled: props.disabled, onEditChange: input.reset,
    onInteractOutside: input.interactOutside, finalFocusEl: input.finalFocus, onValueCommit: ({ value }) => props.onValueCommit?.(value) });
  const inputProps = api.getInputProps();

  return (
    <div {...api.getRootProps()} {...resolveRecipeApi('edit', props)} className={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-edit')}>
      <label className={resolveSlotClass(props.slotProps, 'label')} {...api.getLabelProps()}>{props.label}</label>
      <div className={resolveSlotClass(props.slotProps, 'area')} {...api.getAreaProps()}>
        <span className={resolveSlotClass(props.slotProps, 'preview')} {...editPresentation(api.getPreviewProps())}>{api.valueText}</span>
        <input className={resolveSlotClass(props.slotProps, 'input')} {...editNativeHandlers(inputProps)} type="text"
          onInput={event => input.input(api, event.currentTarget, isComposingEditInput(event.nativeEvent))}
          onCompositionStart={input.startComposition}
          onCompositionEnd={event => input.endComposition(api, event.currentTarget)}
          onKeyDown={event => input.key(api, event.currentTarget, event, event.nativeEvent.isComposing)} />
      </div>
      <div className={resolveSlotClass(props.slotProps, 'control')} {...api.getControlProps()}>
        <button className={resolveSlotClass(props.slotProps, 'editTrigger')} {...api.getEditTriggerProps()}>Edit</button>
        <button className={resolveSlotClass(props.slotProps, 'submitTrigger')} {...editNativeHandlers(api.getSubmitTriggerProps())} onClick={() => input.save(api)}>Save</button>
        <button className={resolveSlotClass(props.slotProps, 'cancelTrigger')} {...api.getCancelTriggerProps()}>Cancel</button>
      </div>
    </div>
  );
}
