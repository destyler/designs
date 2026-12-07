import { controlSizes, type NovaPatch } from "../../shared/nova.js"

export function applyToggleNova({ set, sized }: NovaPatch) {
  for (const size of controlSizes) {
    const height = "{sizes.control." + size + "}"
    sized(size, "root", {
      minH: height,
      h: height,
      minW: height,
      paddingInline: "10px",
      fontSize: size === "sm" ? "0.8rem" : "md",
    })
  }

  set("root", {
    gap: "4px",
    rounded: "lg",
    boxShadow: "none",
    _hover: { bg: "mutedSurface", color: "foreground" },
    _pressed: { bg: "mutedSurface", color: "foreground" },
  })

  sized("sm", "root", { rounded: "md" })
}
