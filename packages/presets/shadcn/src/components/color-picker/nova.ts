import { type NovaPatch } from "../../shared/nova.js"

export function applyColorPickerNova({ set }: NovaPatch) {
  set("input", {
    rounded: "lg",
    boxShadow: "none",
    paddingInline: "10px",
    "&::placeholder": { color: "{colors.secondary}", opacity: 1 },
  })

  for (const slot of ["valueSwatch", "swatchTrigger"])
    set(slot, { rounded: "lg" })
}
