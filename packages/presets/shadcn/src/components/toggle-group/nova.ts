import { controlSizes, type NovaPatch } from "../../shared/nova.js"

export function applyToggleGroupNova({ set, sized }: NovaPatch) {
  for (const size of controlSizes) {
    const height = "{sizes.control." + size + "}"
    sized(size, "item", {
      minHeight: height,
      height,
      fontSize: size === "sm" ? "0.8rem" : "md",
    })
  }

  set("root", { borderRadius: "{radii.lg}" })

  set("item", {
    paddingInline: "8px",
    "&:first-child": {
      borderStartStartRadius: "{radii.lg}",
      borderEndStartRadius: "{radii.lg}",
    },
    "&:last-child": {
      borderStartEndRadius: "{radii.lg}",
      borderEndEndRadius: "{radii.lg}",
    },
    '&[aria-pressed="true"]': { bg: "mutedSurface", color: "foreground" },
  })
}
