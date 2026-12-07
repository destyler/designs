import {
  controlSizes,
  outlineButton,
  type NovaPatch,
} from "../../shared/nova.js"

export function applyCollapsibleNova({ set, sized }: NovaPatch) {
  set("trigger", outlineButton)
  for (const size of controlSizes)
    sized(size, "trigger", {
      height: "{sizes.control." + size + "}",
      minHeight: "{sizes.control." + size + "}",
      fontSize: size === "sm" ? "0.8rem" : "{fontSizes.md}",
    })

  set("content", { paddingBlockStart: 0 })
}
