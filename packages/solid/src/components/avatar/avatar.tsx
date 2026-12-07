import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { createMemo, Show } from "solid-js"
import { Avatar as Primitive } from "@destyler-kit/solid"
import { resolveAvatar } from "./model"
import type { AvatarProps } from "./types"

export function Avatar(props: AvatarProps) {
  const resolved = createMemo(() => resolveAvatar(props))
  return (
    <Show when={`src:${resolved().source ?? ""}`} keyed>
      {(_key) => (
        <Primitive.Root
          {...resolveRecipeApi("avatar", props)}
          class={resolveSlotClass(
            props.slotProps,
            "root",
            "rd-component rd-avatar",
          )}
          role={resolved().label ? "img" : undefined}
          aria-label={resolved().label}
          aria-hidden={resolved().label ? undefined : true}
        >
          <Show when={resolved().source}>
            {(source) => (
              <Primitive.Image
                class={resolveSlotClass(props.slotProps, "image")}
                src={source()}
                alt=""
                aria-hidden="true"
              />
            )}
          </Show>
          <Primitive.Fallback
            class={resolveSlotClass(props.slotProps, "fallback")}
            aria-hidden="true"
          >
            {resolved().text}
          </Primitive.Fallback>
          <Show when={resolved().dot}>
            <span class={resolveSlotClass(props.slotProps, "dot", "rd-avatar-dot")} aria-hidden="true" />
          </Show>
        </Primitive.Root>
      )}
    </Show>
  )
}
