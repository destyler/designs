import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { createMemo, createSignal, For, Show } from 'solid-js'
import { Steps as Primitive } from '@destyler-kit/solid/steps'
import { prepareSteps, validateStepsIndex } from './model'
import type { StepsProps } from './types'

export function Steps(props: StepsProps) {
  const model = createMemo(() => prepareSteps(props))
  const count = () => model().items.length
  const [local, setLocal] = createSignal(validateStepsIndex(props.defaultStep ?? 0, count(), 'defaultStep'))
  const step = () => props.step === undefined ? Math.min(local(), count()) : validateStepsIndex(props.step, count(), 'step')
  return <nav class={resolveSlotClass(props.slotProps, 'root', 'rd-component')} {...resolveRecipeApi("steps", props)} aria-label={model().label}>
    <Primitive.Root class={resolveSlotClass(props.slotProps, 'primitiveRoot')} step={step()} count={count()} onStepChange={({ step: next }) => {
      if (props.step === undefined) setLocal(next)
      props.onStepChange?.(next)
    }}>
      <ol class={resolveSlotClass(props.slotProps, 'list', 'rd-steps-list')} aria-label={model().label}>
        <For each={model().items}>{(item, index) => <li class={resolveSlotClass(props.slotProps, 'item')} aria-current={index() === step() ? 'step' : undefined}
          data-current={index() === step() ? '' : undefined} data-complete={index() < step() ? '' : undefined}>
          {item.label}
          <Show when={item.description?.trim()}><p class={resolveSlotClass(props.slotProps, 'description', 'rd-description')}>{item.description}</p></Show>
        </li>}</For>
      </ol>
      <div class={resolveSlotClass(props.slotProps, 'actions', 'rd-steps-actions')}>
        <Primitive.PrevTrigger class={resolveSlotClass(props.slotProps, 'prevTrigger', 'rd-button')}>{model().previousLabel}</Primitive.PrevTrigger>
        <Primitive.NextTrigger class={resolveSlotClass(props.slotProps, 'nextTrigger', 'rd-button')}>{step() >= count() - 1 ? model().finishLabel : model().nextLabel}</Primitive.NextTrigger>
      </div>
      <div class={resolveSlotClass(props.slotProps, 'status')} role="status">{step() === count() ? model().completedLabel : ''}</div>
    </Primitive.Root>
  </nav>
}
