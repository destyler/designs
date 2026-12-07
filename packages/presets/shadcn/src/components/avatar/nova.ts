import { type NovaPatch } from "../../shared/nova.js"

export function applyAvatarNova({ set, sized }: NovaPatch) {
  set("root", {
    overflow: "visible",
    "&::after": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "50%",
      border: "1px solid {colors.hairline}",
      pointerEvents: "none",
      mixBlendMode: "{effects.avatarBlend}",
    },
  })

  set("image", { borderRadius: "50%" })

  set("fallback", {
    borderRadius: "50%",
    bg: "mutedSurface",
    color: "secondary",
    fontSize: "md",
  })

  sized("sm", "fallback", { fontSize: "sm" })
}
