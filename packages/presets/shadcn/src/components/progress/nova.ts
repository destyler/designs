import { controlSizes, type NovaPatch } from "../../shared/nova.js"

export function applyProgressNova({ set, sized }: NovaPatch) {
  set("root", { display: "flex", flexWrap: "wrap", gap: "12px" })

  set("track", {
    display: "flex",
    alignItems: "center",
    overflow: "hidden auto",
    bg: "mutedSurface",
  })

  for (const size of controlSizes)
    sized(size, "track", {
      height: "{sizes.progressTrack." + size + "}",
    })
}
