<script lang="ts">
  import { untrack, type Snippet } from "svelte"
  import { useColorPickerContext } from "@destyler-kit/svelte/color-picker"
  import { usePresenceContext } from "@destyler-kit/svelte/presence"

  // Kit 0.0.9's Svelte ColorPicker.Content does not attach a DOM node to
  // its presence machine. Use its native context and attach the real node
  // so a closing popup paints its preset animation before becoming hidden.
  let { class: className, label, onkeydown, children }: {
    class?: string
    label: string
    onkeydown?: (event: KeyboardEvent) => void
    children: Snippet
  } = $props()
  const api = useColorPickerContext()
  const presence = usePresenceContext()
  const setNode = (node: Element) => untrack(() => presence().setNode(node))
</script>

{#if !presence().unmounted}
  <div {...api().getContentProps()} {...presence().getPresenceProps()} {@attach setNode}
    class={className} role="dialog" aria-label={label} inert={!api().open} {onkeydown}>
    {@render children()}
  </div>
{/if}
