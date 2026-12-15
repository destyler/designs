import { useEffect, useRef, useState } from "react"
import { Tooltip as Primitive } from "@destyler-kit/react"
import { resolveSlotClass } from "../../styled-system/recipe-contract"
import { Avatar } from "../avatar"
import { attachAvatarOverflowPolicy, avatarOverflowPositioning } from "./model"
import type { AvatarGroupProps, AvatarGroupItem } from "./types"

export function AvatarGroupOverflow({
  hidden,
  size,
  slotProps,
}: Pick<AvatarGroupProps, "size" | "slotProps"> & {
  hidden: readonly AvatarGroupItem[]
}) {
  const root = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  useEffect(
    () =>
      root.current
        ? attachAvatarOverflowPolicy(root.current, setOpen)
        : undefined,
    [],
  )
  const label = `${hidden.length} more ${hidden.length === 1 ? "person" : "people"}`
  return (
    <div ref={root} className="rd-avatar-group-overflow">
      <Primitive.Root
        open={open}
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
          className={resolveSlotClass(
            slotProps,
            "count",
            "rd-avatar-group-count",
          )}
          aria-label={label}
        >
          +{hidden.length}
        </Primitive.Trigger>
        <Primitive.Positioner
          className={resolveSlotClass(slotProps, "positioner")}
        >
          <Primitive.Content className={resolveSlotClass(slotProps, "content")}>
            {hidden.map((item) => (
              <Avatar
                key={item.id}
                alt={item.alt}
                src={item.src}
                fallback={item.fallback}
                dot={item.dot}
                size={size}
              />
            ))}
          </Primitive.Content>
          <Primitive.Arrow
            className={resolveSlotClass(slotProps, "arrow")}
            aria-hidden="true"
          >
            <Primitive.ArrowTip
              className={resolveSlotClass(slotProps, "arrowTip")}
            />
          </Primitive.Arrow>
        </Primitive.Positioner>
      </Primitive.Root>
    </div>
  )
}
