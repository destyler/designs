import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { createMemo, createSignal, createUniqueId, For } from 'solid-js';
import { Dynamic as Primitive } from '@destyler-kit/solid/dynamic';
import { addDynamicTag, dynamicHint, dynamicTranslations, resolveDynamic } from './model'
import type { DynamicProps } from './types';

export function Dynamic(props: DynamicProps) {
  const config = createMemo(() => resolveDynamic(props));
  const hintId = `rd-dynamic-hint-${createUniqueId()}`;
  const [rejected, setRejected] = createSignal(false);

  return (
    <Primitive.Root {...resolveRecipeApi('dynamic', props)} class={resolveSlotClass(props.slotProps,'root','rd-component rd-dynamic')} defaultValue={config().defaultValue} disabled={props.disabled}
      name={props.name} max={config().maxTags} maxLength={config().maxLength} validate={config().validate} delimiter=""
      editable={false} translations={dynamicTranslations} onValueInvalid={() => setRejected(true)}
      onValueChange={({ value }) => { setRejected(false); props.onValueChange?.([...value]); }}>
      <Primitive.Label class={resolveSlotClass(props.slotProps,'label')}>{props.label}</Primitive.Label>
      <Primitive.Control class={resolveSlotClass(props.slotProps,'control')}>
        <Primitive.Context>{api => <>
          <For each={api().value}>{(value, index) => (
            <Primitive.Item class={resolveSlotClass(props.slotProps,'item')} value={value} index={index()}>
              <Primitive.ItemPreview class={resolveSlotClass(props.slotProps,'itemPreview')}>
                <Primitive.ItemText class={resolveSlotClass(props.slotProps,'itemText')}>{value}</Primitive.ItemText>
                <Primitive.ItemDeleteTrigger class={resolveSlotClass(props.slotProps,'itemDeleteTrigger')}><span aria-hidden="true">×</span></Primitive.ItemDeleteTrigger>
              </Primitive.ItemPreview>
            </Primitive.Item>
          )}</For>
          <Primitive.Input class={resolveSlotClass(props.slotProps,'input')} aria-describedby={hintId} enterkeyhint="done" />
          <button class={resolveSlotClass(props.slotProps,'addTrigger','rd-dynamic-add')} type="button" disabled={props.disabled || api().count >= config().maxTags || !api().inputValue}
            onClick={() => addDynamicTag(api(), config().maxTags)}>Add</button>
          <Primitive.ClearTrigger class={resolveSlotClass(props.slotProps,'clearTrigger')}>Clear all</Primitive.ClearTrigger>
          <span aria-hidden="true" class={resolveSlotClass(props.slotProps,'count','rd-dynamic-count')}>{api().count}/{config().maxTags}</span>
        </>}</Primitive.Context>
      </Primitive.Control>
      <p class={resolveSlotClass(props.slotProps,'hint','rd-dynamic-hint')} id={hintId}>{dynamicHint} Limit: {config().maxTags}.</p>
      <p class={resolveSlotClass(props.slotProps,'error','rd-dynamic-error')} role="status">{rejected() ? 'Use a unique tag within the length limit.' : ''}</p>
      <Primitive.HiddenInput />
    </Primitive.Root>
  );
}
