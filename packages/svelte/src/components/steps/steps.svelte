<script lang="ts">
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
  import { untrack } from 'svelte'
  import { Steps as Primitive } from '@destyler-kit/svelte/steps'
  import { prepareSteps, validateStepsIndex } from './model.js'
import type { StepsProps } from './types.js'

  let { label, items, step, defaultStep, previousLabel, nextLabel, finishLabel, completedLabel, onStepChange, slotProps, size }: StepsProps = $props()
  const model = $derived(prepareSteps({ label, items, previousLabel, nextLabel, finishLabel, completedLabel }))
  const count = $derived(model.items.length)
  let local = $state(untrack(() => validateStepsIndex(defaultStep ?? 0, count, 'defaultStep')))
  const current = $derived(step === undefined ? Math.min(local, count) : validateStepsIndex(step, count, 'step'))
  function change({ step: next }: { step: number }) {
    if (step === undefined) local = next
    onStepChange?.(next)
  }
</script>

<nav class={resolveSlotClass(slotProps, 'root', 'rd-component')} {...resolveRecipeApi("steps", { size })} aria-label={model.label}>
  <Primitive.Root class={resolveSlotClass(slotProps, 'primitiveRoot')} step={current} {count} onStepChange={change}>
    <ol class={resolveSlotClass(slotProps, 'list', 'rd-steps-list')} aria-label={model.label}>
      {#each model.items as item, index (item.id)}
        <li class={resolveSlotClass(slotProps, 'item')} aria-current={index === current ? 'step' : undefined}
          data-current={index === current ? '' : undefined} data-complete={index < current ? '' : undefined}>
          {item.label}
          {#if item.description?.trim()}<p class={resolveSlotClass(slotProps, 'description', 'rd-description')}>{item.description}</p>{/if}
        </li>
      {/each}
    </ol>
    <div class={resolveSlotClass(slotProps, 'actions', 'rd-steps-actions')}>
      <Primitive.PrevTrigger class={resolveSlotClass(slotProps, 'prevTrigger', 'rd-button')}>{model.previousLabel}</Primitive.PrevTrigger>
      <Primitive.NextTrigger class={resolveSlotClass(slotProps, 'nextTrigger', 'rd-button')}>{current >= count - 1 ? model.finishLabel : model.nextLabel}</Primitive.NextTrigger>
    </div>
    <div class={resolveSlotClass(slotProps, 'status')} role="status">{current === count ? model.completedLabel : ''}</div>
  </Primitive.Root>
</nav>
