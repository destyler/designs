import { resolveSlotClass, resolveRecipeApi } from '../../styled-system/recipe-contract'
import { useState } from 'react'
import { Steps as Primitive } from '@destyler-kit/react'
import { prepareSteps, validateStepsIndex } from './model'
import type { StepsProps } from './types'

export function Steps(props: StepsProps) {
  const model = prepareSteps(props)
  const count = model.items.length
  const [local, setLocal] = useState(() => validateStepsIndex(props.defaultStep ?? 0, count, 'defaultStep'))
  const step = props.step === undefined ? Math.min(local, count) : validateStepsIndex(props.step, count, 'step')
  return <nav className={resolveSlotClass(props.slotProps, 'root', 'rd-component')} {...resolveRecipeApi("steps", props)} aria-label={model.label}>
    <Primitive.Root className={resolveSlotClass(props.slotProps, 'primitiveRoot')} step={step} count={count} onStepChange={({ step: next }) => {
      if (props.step === undefined) setLocal(next)
      props.onStepChange?.(next)
    }}>
      <ol className={resolveSlotClass(props.slotProps, 'list', 'rd-steps-list')} aria-label={model.label}>
        {model.items.map((item, index) => <li className={resolveSlotClass(props.slotProps, 'item')} key={item.id} aria-current={index === step ? 'step' : undefined}
          data-current={index === step ? '' : undefined} data-complete={index < step ? '' : undefined}>
          {item.label}
          {item.description?.trim() && <p className={resolveSlotClass(props.slotProps, 'description', 'rd-description')}>{item.description}</p>}
        </li>)}
      </ol>
      <div className={resolveSlotClass(props.slotProps, 'actions', 'rd-steps-actions')}>
        <Primitive.PrevTrigger className={resolveSlotClass(props.slotProps, 'prevTrigger', 'rd-button')}>{model.previousLabel}</Primitive.PrevTrigger>
        <Primitive.NextTrigger className={resolveSlotClass(props.slotProps, 'nextTrigger', 'rd-button')}>{step >= count - 1 ? model.finishLabel : model.nextLabel}</Primitive.NextTrigger>
      </div>
      <div className={resolveSlotClass(props.slotProps, 'status')} role="status">{step === count ? model.completedLabel : ''}</div>
    </Primitive.Root>
  </nav>
}
