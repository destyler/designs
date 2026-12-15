<script lang="ts">
  import { Tooltip, AvatarGroup, Dialog, Popover } from '../../packages/svelte/src'
  let showOther = $state(true)
  const items = [{ id: 'alice', alt: 'Alice' }, { id: 'bob', alt: 'Bob' }, { id: 'carol', alt: 'Carol' }]
</script>
<div data-composition style="display:grid;gap:2.5rem">
  <button type="button" onclick={() => { showOther = !showOther }}>Toggle hover help</button>
  {#if showOther}<Tooltip trigger="Hover help" text="Pointer help" />{/if}
  <Tooltip trigger="Focus help" text="Keyboard help" />
  <AvatarGroup {items} max={1} showOverflowTooltip />
  <Dialog trigger="Open modal" title="Modal">
    <Tooltip trigger="Modal help" text="Modal keyboard help" />
  </Dialog>
  <Popover trigger="Open popover" title="Popover">
    <Tooltip trigger="Popover help" text="Popover keyboard help" />
  </Popover>
</div>
