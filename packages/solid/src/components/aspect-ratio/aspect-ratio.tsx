import { resolveSlotClass } from '../../styled-system/recipe-contract'
import { AspectRatio as Primitive } from '@destyler-kit/solid/aspect-ratio';
import type { JSX } from 'solid-js';
import { validateAspectRatio } from './model'
import type { AspectRatioProps } from './types';

export function AspectRatio(props: AspectRatioProps & { children?: JSX.Element }) {
  return (
    <Primitive.Root class={resolveSlotClass(props.slotProps, 'root')} ratio={validateAspectRatio(props.ratio)}>
      <Primitive.Content class={resolveSlotClass(props.slotProps, 'content')}>{props.children}</Primitive.Content>
    </Primitive.Root>
  );
}
