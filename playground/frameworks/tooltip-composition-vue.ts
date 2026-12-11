import { defineComponent, h, ref } from 'vue'
import { Tooltip, AvatarGroup, Dialog, Popover } from '../../packages/vue/src'

export const TooltipComposition = defineComponent({
  setup() {
    const showOther = ref(true)
    const items = [{ id: 'alice', alt: 'Alice' }, { id: 'bob', alt: 'Bob' }, { id: 'carol', alt: 'Carol' }]
    return () => h('div', { 'data-composition': '', style: { display: 'grid', gap: '2.5rem' } }, [
      h('button', { type: 'button', onClick: () => { showOther.value = !showOther.value } }, 'Toggle hover help'),
      showOther.value && h(Tooltip, { trigger: 'Hover help', text: 'Pointer help' }),
      h(Tooltip, { trigger: 'Focus help', text: 'Keyboard help' }),
      h(AvatarGroup, { items, max: 1, showOverflowTooltip: true }),
      h(Dialog, { trigger: 'Open modal', title: 'Modal' }, () => h(Tooltip, { trigger: 'Modal help', text: 'Modal keyboard help' })),
      h(Popover, { trigger: 'Open popover', title: 'Popover' }, () => h(Tooltip, { trigger: 'Popover help', text: 'Popover keyboard help' })),
    ])
  },
})
