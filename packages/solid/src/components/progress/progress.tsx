import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { createMemo, createUniqueId } from 'solid-js';
import { Progress as Primitive } from '@destyler-kit/solid';
import { resolveProgress } from './model'
import type { ProgressProps } from './types';

export function Progress(props: ProgressProps) {
  const labelId = createUniqueId();
  const resolved = createMemo(() => resolveProgress(props));
  return <Primitive.Root {...resolveRecipeApi("progress", props)} class={resolveSlotClass(props.slotProps, 'root', 'rd-component')} value={resolved().value} min={resolved().min} max={resolved().max}>
    <span class={resolveSlotClass(props.slotProps, 'label', 'rd-progress-label')} id={labelId}>{resolved().label}</span>
    <Primitive.Track class={resolveSlotClass(props.slotProps, 'track')} aria-labelledby={labelId}>
      <Primitive.Range class={resolveSlotClass(props.slotProps, 'range')} />
    </Primitive.Track>
  </Primitive.Root>;
}
