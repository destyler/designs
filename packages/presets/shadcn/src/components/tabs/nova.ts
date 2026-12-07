import { controlSizes, type NovaPatch } from "../../shared/nova.js"

export function applyTabsNova({ set, sized }: NovaPatch) {
  set("list", {
    backgroundColor: "{colors.mutedSurface}",
    "&:not([data-orientation=vertical])": { height: "32px" },
  })

  set("trigger", { padding: "2px 6px", minHeight: 0 })

  for (const size of controlSizes) {
    const height = "calc({sizes.control." + size + "} - 7px)"
    sized(size, "trigger", { minHeight: height, height })
    sized(size, "list", {
      "&:not([data-orientation=vertical])": {
        height: "{sizes.control." + size + "}",
      },
    })
  }
}
