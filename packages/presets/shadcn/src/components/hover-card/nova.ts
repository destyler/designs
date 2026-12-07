import { popupRing, type NovaPatch } from "../../shared/nova.js"

export function applyHoverCardNova({ set, sized }: NovaPatch) {
  set("trigger", {
    color: "{colors.foreground}",
    textDecoration: "none",
    _hover: { textDecoration: "none" },
  })

  set("content", {
    border: 0,
    borderRadius: "{radii.lg}",
    rounded: "lg",
    boxShadow: popupRing + ", {shadows.overlay}",
    _open: { animation: "rd-shadcn-enter 100ms ease-out" },
  })

  set("content", { gap: 0, lineHeight: "20px" })

  set("description", { color: "{colors.popoverForeground}" })

  sized("md", "content", { padding: "10px" })
}
