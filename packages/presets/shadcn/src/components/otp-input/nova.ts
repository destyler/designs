import { controlSizes, type NovaPatch } from "../../shared/nova.js"

export function applyOtpInputNova({ set, sized }: NovaPatch) {
  for (const size of controlSizes) {
    const height = "{sizes.control." + size + "}"
    sized(size, "input", {
      width: height,
      height,
      minHeight: height,
      fontSize: "md",
    })
  }

  set("input", {
    "&::placeholder": { color: "transparent" },
    boxShadow: "none",
    "&:first-of-type": {
      borderStartStartRadius: "{radii.lg}",
      borderEndStartRadius: "{radii.lg}",
    },
    "&:last-of-type": {
      borderStartEndRadius: "{radii.lg}",
      borderEndEndRadius: "{radii.lg}",
      borderInlineEndWidth: "1px",
    },
  })
}
