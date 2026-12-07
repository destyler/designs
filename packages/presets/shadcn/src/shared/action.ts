import { controlSizes, outlineButton, type NovaPatch } from "./nova.js"
import { solidButton } from "./solid-button.js"

// Shared Nova button anatomy for action slots. Individual components decide
// which slots use solid or outline surfaces.
export function applyNovaAction(
  { set, sized }: Pick<NovaPatch, "set" | "sized">,
  slot: string,
  kind: "solid" | "outline",
) {
  // Override borderColor and shadow aliases inherited from New York.
  set(slot, {
    ...(kind === "solid" ? solidButton : outlineButton),
    borderColor:
      kind === "solid" ? "transparent" : "{colors.outlineButtonBorder}",
    shadow: "none",
  })
  for (const size of controlSizes)
    sized(size, slot, {
      minHeight: "{sizes.control." + size + "}",
      height: "{sizes.control." + size + "}",
      fontSize: size === "sm" ? "0.8rem" : "{fontSizes.md}",
    })
}
