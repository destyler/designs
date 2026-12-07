import { resolveRecipeApi, resolveSlotClass } from "../../styled-system/recipe-contract"
import { Avatar } from "../avatar"
import { resolveAvatarGroup } from "./model"
import type { AvatarGroupProps } from "./types"

export function AvatarGroup(props: AvatarGroupProps) {
  const { label, visible, remaining } = resolveAvatarGroup(props)
  return (
    <div {...resolveRecipeApi("avatar-group", props)} className={resolveSlotClass(props.slotProps, "root", "rd-component rd-avatar-group")} role="group" aria-label={label}>
      {visible.map(item => <Avatar key={item.id} alt={item.alt} src={item.src} fallback={item.fallback} dot={item.dot} size={props.size} slotProps={{ root: { className: "rd-avatar-group-item" } }} />)}
      {remaining > 0 && <span className={resolveSlotClass(props.slotProps, "count", "rd-avatar-group-count")} role="img" aria-label={`${remaining} more ${remaining === 1 ? "person" : "people"}`}>+{remaining}</span>}
    </div>
  )
}
