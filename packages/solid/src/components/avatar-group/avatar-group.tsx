import { createMemo, For, Show } from "solid-js"
import {
  resolveRecipeApi,
  resolveSlotClass,
} from "../../styled-system/recipe-contract"
import { AvatarGroupOverflow } from "./overflow"
import { Avatar } from "../avatar"
import { resolveAvatarGroup } from "./model"
import type { AvatarGroupProps } from "./types"

export function AvatarGroup(props: AvatarGroupProps) {
  const resolved = createMemo(() => resolveAvatarGroup(props))
  return (
    <div
      {...resolveRecipeApi("avatar-group", props)}
      class={resolveSlotClass(
        props.slotProps,
        "root",
        "rd-component rd-avatar-group",
      )}
      role="group"
      aria-label={resolved().label}
    >
      <For each={resolved().visible}>
        {(item) => (
          <Avatar
            alt={item.alt}
            src={item.src}
            fallback={item.fallback}
            dot={item.dot}
            size={props.size}
            slotProps={{ root: { className: "rd-avatar-group-item" } }}
          />
        )}
      </For>
      <Show when={resolved().remaining > 0}>
        <Show
          when={props.showOverflowTooltip}
          fallback={
            <span
              class={resolveSlotClass(
                props.slotProps,
                "count",
                "rd-avatar-group-count",
              )}
              role="img"
              aria-label={`${resolved().remaining} more ${resolved().remaining === 1 ? "person" : "people"}`}
            >
              +{resolved().remaining}
            </span>
          }
        >
          <AvatarGroupOverflow
            hidden={resolved().hidden}
            size={props.size}
            slotProps={props.slotProps}
          />
        </Show>
      </Show>
    </div>
  )
}
