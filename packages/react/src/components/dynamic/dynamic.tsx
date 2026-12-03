import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { useId, useState } from 'react';
import { Dynamic as Primitive } from '@destyler-kit/react';
import { addDynamicTag, dynamicHint, dynamicTranslations, resolveDynamic } from './model'
import type { DynamicProps } from './types';

export function Dynamic(props: DynamicProps) {
  const config = resolveDynamic(props);
  const hintId = useId();
  const [rejected, setRejected] = useState(false);

  return (
    <Primitive.Root {...resolveRecipeApi('dynamic', props)} className={resolveSlotClass(props.slotProps,'root','rd-component rd-dynamic')} defaultValue={config.defaultValue} disabled={props.disabled}
      name={props.name} max={config.maxTags} maxLength={config.maxLength} validate={config.validate} delimiter=""
      editable={false} translations={dynamicTranslations} onValueInvalid={() => setRejected(true)}
      onValueChange={({ value }) => { setRejected(false); props.onValueChange?.([...value]); }}>
      <Primitive.Label className={resolveSlotClass(props.slotProps,'label')}>{props.label}</Primitive.Label>
      <Primitive.Control className={resolveSlotClass(props.slotProps,'control')}>
        <Primitive.Context>{api => <>
          {api.value.map((value, index) => (
            <Primitive.Item className={resolveSlotClass(props.slotProps,'item')} key={value} value={value} index={index}>
              <Primitive.ItemPreview className={resolveSlotClass(props.slotProps,'itemPreview')}>
                <Primitive.ItemText className={resolveSlotClass(props.slotProps,'itemText')}>{value}</Primitive.ItemText>
                <Primitive.ItemDeleteTrigger className={resolveSlotClass(props.slotProps,'itemDeleteTrigger')}><span aria-hidden="true">×</span></Primitive.ItemDeleteTrigger>
              </Primitive.ItemPreview>
            </Primitive.Item>
          ))}
          <Primitive.Input className={resolveSlotClass(props.slotProps,'input')} aria-describedby={hintId} enterKeyHint="done" />
          <button className={resolveSlotClass(props.slotProps,'addTrigger','rd-dynamic-add')} type="button" disabled={props.disabled || api.count >= config.maxTags || !api.inputValue}
            onClick={() => addDynamicTag(api, config.maxTags)}>Add</button>
          <Primitive.ClearTrigger className={resolveSlotClass(props.slotProps,'clearTrigger')}>Clear all</Primitive.ClearTrigger>
          <span aria-hidden="true" className={resolveSlotClass(props.slotProps,'count','rd-dynamic-count')}>{api.count}/{config.maxTags}</span>
        </>}</Primitive.Context>
      </Primitive.Control>
      <p className={resolveSlotClass(props.slotProps,'hint','rd-dynamic-hint')} id={hintId}>{dynamicHint} Limit: {config.maxTags}.</p>
      <p className={resolveSlotClass(props.slotProps,'error','rd-dynamic-error')} role="status">{rejected ? 'Use a unique tag within the length limit.' : ''}</p>
      <Primitive.HiddenInput />
    </Primitive.Root>
  );
}
