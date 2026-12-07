import { type NovaPatch } from "../../shared/nova.js"

export function applyAvatarGroupNova({ set, sized }: NovaPatch) {
  set("root", { display: "flex" })

  set("count", { bg: "mutedSurface" })

  sized("sm", "count", { fontSize: "md" })
}
