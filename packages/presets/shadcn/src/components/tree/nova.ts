import { type NovaPatch } from "../../shared/nova.js"

export function applyTreeNova({ set }: NovaPatch) {
  for (const slot of ["branchControl", "item"])
    set(slot, {
      borderRadius: "{radii.md}",
      gap: "6px",
      _selected: {
        backgroundColor: "{colors.mutedSurface}",
        color: "{colors.foreground}",
        fontWeight: "medium",
      },
    })
}
