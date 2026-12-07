import { controlSizes, type NovaPatch } from "../../shared/nova.js"

export function applyFieldsetNova({ set, sized }: NovaPatch) {
  set("root", { gap: "16px" })

  set("legend", { marginBlockEnd: "6px", paddingInline: 0 })

  set("root", { padding: 0 })

  for (const size of controlSizes) sized(size, "root", { p: 0 })

  sized("md", "legend", { fontSize: "lg" })
}
