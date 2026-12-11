import { createSignal, For, onCleanup, onMount } from "solid-js"
import { Tooltip as Primitive } from "@destyler-kit/solid/tooltip"
import { resolveSlotClass } from "../../styled-system/recipe-contract"
import { Avatar } from "../avatar"
import { attachAvatarOverflowPolicy, avatarOverflowPositioning } from "./model"
import type { AvatarGroupProps, AvatarGroupItem } from "./types"

export function AvatarGroupOverflow(
  props: Pick<AvatarGroupProps, "size" | "slotProps"> & {
    hidden: readonly AvatarGroupItem[]
  },
) {
  let root: HTMLDivElement | undefined
  const [open, setOpen] = createSignal(false)
  onMount(() => {
    if (root) {
      const dispose = attachAvatarOverflowPolicy(root, setOpen)
      if (dispose) onCleanup(dispose)
    }
  })
  const label = () =>
    `${props.hidden.length} more ${props.hidden.length === 1 ? "person" : "people"}`
  return (
    <div ref={node => { root = node }} class="rd-avatar-group-overflow">
      <Primitive.Root
        open={open()}
        interactive
        closeOnEscape={false}
        closeOnClick={false}
        closeOnPointerDown={false}
        closeOnScroll={false}
        lazyMount={false}
        unmountOnExit={false}
        positioning={avatarOverflowPositioning}
      >
        <Primitive.Trigger
          type="button"
          class={resolveSlotClass(
            props.slotProps,
            "count",
            "rd-avatar-group-count",
          )}
          aria-label={label()}
        >
          +{props.hidden.length}
        </Primitive.Trigger>
        <Primitive.Positioner
          class={resolveSlotClass(props.slotProps, "positioner")}
        >
          <Primitive.Content
            class={resolveSlotClass(props.slotProps, "content")}
          >
            <For each={props.hidden}>
              {(item) => (
                <Avatar
                  alt={item.alt}
                  src={item.src}
                  fallback={item.fallback}
                  dot={item.dot}
                  size={props.size}
                />
              )}
            </For>
          </Primitive.Content>
          <Primitive.Arrow
            class={resolveSlotClass(props.slotProps, "arrow")}
            aria-hidden="true"
          >
            <Primitive.ArrowTip
              class={resolveSlotClass(props.slotProps, "arrowTip")}
            />
          </Primitive.Arrow>
        </Primitive.Positioner>
      </Primitive.Root>
    </div>
  )
}
