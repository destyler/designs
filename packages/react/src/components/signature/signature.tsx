import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { useEffect, useId, useState } from 'react';
import { useSignature } from '@destyler-kit/react';
import { createSignatureSession, signatureClearButton, signatureDrawing, signatureHint, signatureLabels, signatureStatus, signatureSurface } from './model'
import type { SignatureProps } from './types';

export function Signature(props: SignatureProps) {
  const [session] = useState(createSignatureSession);
  const [paths, setPaths] = useState<string[]>([]);
  const hint = useId();
  const api = useSignature({ drawing: signatureDrawing, disabled: props.disabled, translations: signatureLabels(props.label),
    onDrawEnd: ({ paths: actual }) => session.done(actual, next => { setPaths(next); props.onPathsChange?.([...next]); }) });
  useEffect(() => { if (props.disabled) session.abort(api.clear); }, [props.disabled, api.clear, session]);
  const labelId = api.getLabelProps().id;
  const clear = signatureClearButton(api.getClearTriggerProps());

  return (
    <div {...api.getRootProps()} className={resolveSlotClass(props.slotProps, 'root', 'rd-component rd-signature')} {...resolveRecipeApi("signature", { size: props.size })} role="group" aria-labelledby={labelId} aria-describedby={hint}>
      <span className={resolveSlotClass(props.slotProps, 'label')} id={labelId} data-scope="signature" data-part="label">{props.label}</span>
      <p id={hint} className={resolveSlotClass(props.slotProps, 'hint', 'rd-signature-hint')}>{signatureHint}</p>
      <div className={resolveSlotClass(props.slotProps, 'control')} {...signatureSurface(api.getControlProps())} aria-hidden="true"
        onPointerDownCapture={event => session.down(event, props.disabled)}
        onPointerUpCapture={event => session.up(event.pointerId)}
        onPointerCancelCapture={event => session.abort(api.clear, event.pointerId)}
        onLostPointerCapture={event => session.abort(api.clear, event.pointerId)}
        onContextMenuCapture={() => session.abort(api.clear)}>
        <span className={resolveSlotClass(props.slotProps, 'guide')} {...api.getGuideProps()} />
        <svg className={resolveSlotClass(props.slotProps, 'segment')} {...api.getSegmentProps()}>
          {paths.map((path, index) => <path className={resolveSlotClass(props.slotProps, 'segmentPath')} key={index} {...api.getSegmentPathProps({ path })} />)}
          {api.currentPath && <path className={resolveSlotClass(props.slotProps, 'segmentPath')} {...api.getSegmentPathProps({ path: api.currentPath })} data-draft="" />}
        </svg>
      </div>
      <div className={resolveSlotClass(props.slotProps, 'actions', 'rd-signature-actions')}>
        <p className={resolveSlotClass(props.slotProps, 'status')} data-rd-slot="signature-status" role="status">{signatureStatus(paths.length)}</p>
        <button className={resolveSlotClass(props.slotProps, 'clearTrigger')} {...clear} onClick={event => session.clear(api.clear, event.currentTarget)}>Clear</button>
      </div>
    </div>
  );
}
