import { glyph, popupRing, type NovaPatch } from "../../shared/nova.js"

export function applyDialogNova({ set, sized }: NovaPatch) {
  set("trigger", {
    minH: "control.md",
    h: "control.md",
    padding: "0 10px",
    gap: "6px",
    rounded: "lg",
    border: "1px solid transparent",
    backgroundClip: "padding-box",
    userSelect: "none",
    _hover: {
      backgroundColor: "color-mix(in oklch,{colors.primary} 80%,transparent)",
    },
  })

  set("backdrop", {
    backgroundColor: "rgb(0 0 0 / 10%)",
    backdropFilter: "blur(4px)",
    _open: { animation: "rd-shadcn-fade 100ms ease-out" },
  })

  set("content", {
    border: 0,
    rounded: "xl",
    bg: "popover",
    color: "popoverForeground",
    boxShadow: popupRing,
    fontSize: "md",
    _open: { animation: "rd-shadcn-enter 100ms ease-out" },
  })

  set("title", {
    fontWeight: "medium",
    fontSize: "lg",
    lineHeight: 1,
    paddingInline: 0,
    paddingInlineEnd: "28px",
    textAlign: "start",
  })

  set("description", { textAlign: "start" })

  for (const size of ["sm", "md", "lg"] as const)
    sized(size, "content", {
      width: "min({sizes.dialog." + size + "},100%)",
      padding: "16px",
    })

  set("closeTrigger", {
    width: "28px",
    height: "28px",
    rounded: "md",
    opacity: 1,
    _hover: { bg: "highlight" },
    "&::before": { display: "none" },
    "&::after": glyph("M18 6 6 18 M6 6 18 18"),
  })
}
