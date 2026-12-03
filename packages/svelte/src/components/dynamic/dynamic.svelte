<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import { Dynamic as Primitive } from '@destyler-kit/svelte/dynamic';
  import { addDynamicTag, dynamicHint, dynamicTranslations, resolveDynamic } from './model.js'
import type { DynamicProps } from './types.js';

  const props: DynamicProps = $props();
  const id = $props.id();
  const hintId = `${id}-hint`;
  let rejected = $state(false);
  const config = $derived(resolveDynamic(props));
</script>

<Primitive.Root {...resolveRecipeApi('dynamic', props)} class={resolveSlotClass(props.slotProps,'root','rd-component rd-dynamic')} defaultValue={config.defaultValue} disabled={props.disabled}
  name={props.name} max={config.maxTags} maxLength={config.maxLength} validate={config.validate} delimiter=""
  editable={false} translations={dynamicTranslations} onValueInvalid={() => { rejected = true; }}
  onValueChange={({ value }) => { rejected = false; props.onValueChange?.([...value]); }}>
  <Primitive.Label class={resolveSlotClass(props.slotProps,'label')}>{props.label}</Primitive.Label>
  <Primitive.Control class={resolveSlotClass(props.slotProps,'control')}>
    <Primitive.Context>
      {#snippet render(api)}
        {#each api().value as value, index (value)}
          <Primitive.Item class={resolveSlotClass(props.slotProps,'item')} {value} {index}>
            <Primitive.ItemPreview class={resolveSlotClass(props.slotProps,'itemPreview')}>
              <Primitive.ItemText class={resolveSlotClass(props.slotProps,'itemText')}>{value}</Primitive.ItemText>
              <Primitive.ItemDeleteTrigger class={resolveSlotClass(props.slotProps,'itemDeleteTrigger')}><span aria-hidden="true">×</span></Primitive.ItemDeleteTrigger>
            </Primitive.ItemPreview>
          </Primitive.Item>
        {/each}
        <Primitive.Input class={resolveSlotClass(props.slotProps,'input')} aria-describedby={hintId} enterkeyhint="done" />
        <button class={resolveSlotClass(props.slotProps,'addTrigger','rd-dynamic-add')} type="button" disabled={props.disabled || api().count >= config.maxTags || !api().inputValue}
          onclick={() => addDynamicTag(api(), config.maxTags)}>Add</button>
        <Primitive.ClearTrigger class={resolveSlotClass(props.slotProps,'clearTrigger')}>Clear all</Primitive.ClearTrigger>
        <span aria-hidden="true" class={resolveSlotClass(props.slotProps,'count','rd-dynamic-count')}>{api().count}/{config.maxTags}</span>
      {/snippet}
    </Primitive.Context>
  </Primitive.Control>
  <p class={resolveSlotClass(props.slotProps,'hint','rd-dynamic-hint')} id={hintId}>{dynamicHint} Limit: {config.maxTags}.</p>
  <p class={resolveSlotClass(props.slotProps,'error','rd-dynamic-error')} role="status">{rejected ? 'Use a unique tag within the length limit.' : ''}</p>
  <Primitive.HiddenInput />
</Primitive.Root>
