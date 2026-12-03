import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { createEffect, createMemo, createSignal, createUniqueId, For, Show } from 'solid-js';
import { useSignature } from '@destyler-kit/solid/signature';
import { createSignatureSession, signatureClearButton, signatureDrawing, signatureHint, signatureLabels, signatureStatus, signatureSurface } from './model'
import type { SignatureProps } from './types';

export function Signature(props: SignatureProps) {
  const session = createSignatureSession();
  const [paths, setPaths] = createSignal<string[]>([]);
  const hint = `rd-signature-hint-${createUniqueId()}`;
  const translations = createMemo(() => signatureLabels(props.label));
  const api = useSignature({ drawing: signatureDrawing, get disabled() { return props.disabled; },
    get translations() { return translations(); },
    onDrawEnd: ({ paths: actual }) => session.done(actual, next => { setPaths(next); props.onPathsChange?.([...next]); }) });
  createEffect(() => { if (props.disabled) session.abort(api().clear); });
  const labelId = () => api().getLabelProps().id;

  return (
    <div {...api().getRootProps()} class={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-signature')} {...resolveRecipeApi("signature", { size: props.size })} role="group" aria-labelledby={labelId()} aria-describedby={hint}>
      <span class={resolveSlotClass(props.slotProps, 'label')} id={labelId()} data-scope="signature" data-part="label">{props.label}</span>
      <p id={hint} class={resolveSlotClass(props.slotProps, 'hint', 'rd-signature-hint')}>{signatureHint}</p>
      <div class={resolveSlotClass(props.slotProps, 'control')} {...signatureSurface(api().getControlProps())} aria-hidden="true"
        on:pointerdown={{ capture: true, handleEvent(event) { session.down(event, props.disabled); } }}
        on:pointerup={{ capture: true, handleEvent(event) { session.up(event.pointerId); } }}
        on:pointercancel={{ capture: true, handleEvent(event) { session.abort(api().clear, event.pointerId); } }}
        on:lostpointercapture={event => session.abort(api().clear, event.pointerId)}
        on:contextmenu={{ capture: true, handleEvent() { session.abort(api().clear); } }}>
        <span class={resolveSlotClass(props.slotProps, 'guide')} {...api().getGuideProps()} />
        <svg class={resolveSlotClass(props.slotProps, 'segment')} {...api().getSegmentProps()}>
          <For each={paths()}>{path => <path class={resolveSlotClass(props.slotProps, 'segmentPath')} {...api().getSegmentPathProps({ path })} />}</For>
          <Show when={api().currentPath}>{path => <path class={resolveSlotClass(props.slotProps, 'segmentPath')} {...api().getSegmentPathProps({ path: path() })} data-draft="" />}</Show>
        </svg>
      </div>
      <div class={resolveSlotClass(props.slotProps, 'actions', 'rd-signature-actions')}>
        <p class={resolveSlotClass(props.slotProps, 'status')} data-rd-slot="signature-status" role="status">{signatureStatus(paths().length)}</p>
        <button class={resolveSlotClass(props.slotProps, 'clearTrigger')} {...signatureClearButton(api().getClearTriggerProps())} onClick={event => session.clear(api().clear, event.currentTarget)}>Clear</button>
      </div>
    </div>
  );
}
