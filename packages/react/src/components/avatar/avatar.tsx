import {
  resolveSlotClass,
  resolveRecipeApi,
} from "../../styled-system/recipe-contract"
import { Avatar as Primitive } from "@destyler-kit/react"
import { resolveAvatar } from "./model"
import type { AvatarProps } from "./types"

export function Avatar(props: AvatarProps) {
  const { source, label, text } = resolveAvatar(props)
  // A different URL starts a fresh primitive image state, not a visible stale image.
  return (
    <Primitive.Root
      {...resolveRecipeApi("avatar", props)}
      key={source ?? ""}
      className={resolveSlotClass(
        props.slotProps,
        "root",
        "rd-component rd-avatar",
      )}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {source && (
        <Primitive.Image
          className={resolveSlotClass(props.slotProps, "image")}
          src={source}
          alt=""
          aria-hidden="true"
        />
      )}
      <Primitive.Fallback
        className={resolveSlotClass(props.slotProps, "fallback")}
        aria-hidden="true"
      >
        {text}
      </Primitive.Fallback>
    </Primitive.Root>
  )
}
