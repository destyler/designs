<script lang="ts">
  import { untrack } from 'svelte'
  import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract.js'
import { resolveRootApi, attachRootRef } from '../../hooks/dom-ref.js'
  import { Timer as Primitive } from '@destyler-kit/svelte/timer'
  import { readyTimerInterval, resetReadyTimer, timerAction, timerActionLabel, timerDisplay, timerText } from './model.js'
import type { TimerProps } from './types.js'

  let { label, startLabel, pauseLabel, resumeLabel, resetLabel, slotProps, rootProps, rootRef, size }: TimerProps = $props()
  const text = $derived(timerText({ label, startLabel, pauseLabel, resumeLabel, resetLabel }))
  let wrapper:HTMLDivElement
  const readyRoot=$derived(resolveRootApi(rootProps,'rd-component rd-timer'))
  $effect(()=>{const callback=rootRef,node=wrapper;return untrack(()=>attachRootRef(callback,node))})
</script>

<div class={readyRoot.className} {...readyRoot.attributes} {...resolveRecipeApi("timer", { size })} bind:this={wrapper}>
  <Primitive.Root class={resolveSlotClass(slotProps, 'root')} role="group" aria-label={text.label} interval={readyTimerInterval}>
    <Primitive.Context>
      {#snippet api(timer)}
        <Primitive.Area class={resolveSlotClass(slotProps, 'area')} aria-live="off">{timerDisplay(timer().formattedTime)}</Primitive.Area>
        <Primitive.Control class={resolveSlotClass(slotProps, 'control')}>
          <Primitive.ActionTrigger action={timerAction(timer())} class={resolveSlotClass(slotProps, 'actionTrigger', 'rd-button')}>{timerActionLabel(timer(), text)}</Primitive.ActionTrigger>
          <button data-rd-slot="timer-reset" type="button" class={resolveSlotClass(slotProps, 'resetTrigger', 'rd-button')} onclick={() => resetReadyTimer(timer())}>{text.resetLabel}</button>
        </Primitive.Control>
      {/snippet}
    </Primitive.Context>
  </Primitive.Root>
</div>
