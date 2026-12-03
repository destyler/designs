<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import { useSignature } from '@destyler-kit/svelte/signature';
  import { createSignatureSession, signatureClearButton, signatureDrawing, signatureHint, signatureLabels, signatureStatus, signatureSurface } from './model.js'
import type { SignatureProps } from './types.js';

  const props: SignatureProps = $props();
  const id = $props.id();
  const hint = `${id}-hint`;
  const session = createSignatureSession();
  let paths = $state.raw<string[]>([]);
  const api = useSignature(() => ({ id, drawing: signatureDrawing, disabled: props.disabled, translations: signatureLabels(props.label),
    onDrawEnd: ({ paths: actual }) => session.done(actual, next => { paths = next; props.onPathsChange?.([...next]); }) }));
  $effect(() => { if (props.disabled) session.abort(api().clear); });
  const labelId = $derived(api().getLabelProps().id);
</script>

<div {...api().getRootProps()} class={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-signature')} {...resolveRecipeApi("signature", { size: props.size })} role="group" aria-labelledby={labelId} aria-describedby={hint}>
  <span class={resolveSlotClass(props.slotProps, 'label')} id={labelId} data-scope="signature" data-part="label">{props.label}</span>
  <p id={hint} class={resolveSlotClass(props.slotProps, 'hint', 'rd-signature-hint')}>{signatureHint}</p>
  <div class={resolveSlotClass(props.slotProps, 'control')} {...signatureSurface(api().getControlProps())} aria-hidden="true"
    onpointerdowncapture={event => session.down(event, props.disabled)}
    onpointerupcapture={event => session.up(event.pointerId)}
    onpointercancelcapture={event => session.abort(api().clear, event.pointerId)}
    onlostpointercapture={event => session.abort(api().clear, event.pointerId)}
    oncontextmenucapture={() => session.abort(api().clear)}>
    <span class={resolveSlotClass(props.slotProps, 'guide')} {...api().getGuideProps()}></span>
    <svg class={resolveSlotClass(props.slotProps, 'segment')} {...api().getSegmentProps()}>
      {#each paths as path}
        <path class={resolveSlotClass(props.slotProps, 'segmentPath')} {...api().getSegmentPathProps({ path })}></path>
      {/each}
      {#if api().currentPath}
        <path class={resolveSlotClass(props.slotProps, 'segmentPath')} {...api().getSegmentPathProps({ path: api().currentPath ?? '' })} data-draft=""></path>
      {/if}
    </svg>
  </div>
  <div class={resolveSlotClass(props.slotProps, 'actions', 'rd-signature-actions')}>
    <p class={resolveSlotClass(props.slotProps, 'status')} data-rd-slot="signature-status" role="status">{signatureStatus(paths.length)}</p>
    <button class={resolveSlotClass(props.slotProps, 'clearTrigger')} {...signatureClearButton(api().getClearTriggerProps())} onclick={event => session.clear(api().clear, event.currentTarget)}>Clear</button>
  </div>
</div>
