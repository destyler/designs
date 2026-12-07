import { controlSizes, type NovaPatch } from "../../shared/nova.js"
import { invalid } from "../../shared/invalid.js"

export function applyFieldNova({ set, sized }: NovaPatch) {
  // Inputs, choice controls and progress: Nova uses a 28/32/36 control
  // scale and a 4px progress/slider track. The component sizes are independent
  // of the legacy recipe options, so preserve the public sm/md/lg axes.
  set("input", {
    rounded: "lg",
    padding: "4px 10px",
    boxShadow: "none",
    transitionProperty:
      "color,background-color,border-color,outline-color,text-decoration-color,fill,stroke",
    "&::placeholder": { color: "{colors.secondary}", opacity: 1 },
    _disabled: {
      opacity: "disabled",
      cursor: "not-allowed",
      backgroundColor: "color-mix(in oklch,{colors.input} 50%,transparent)",
    },
  })

  set("label", { lineHeight: "1.375" })

  set("error", { color: "destructive", fontWeight: "normal" })

  set("input", {
    _invalid: { ...invalid, color: "{colors.destructive}" },
  })

  set("label", {
    _invalid: { color: "{colors.destructive}" },
    _disabled: { opacity: "disabled" },
  })

  for (const size of controlSizes) {
    const height = "{sizes.control." + size + "}"
    sized(size, "input", { minHeight: height, height })
  }
}
