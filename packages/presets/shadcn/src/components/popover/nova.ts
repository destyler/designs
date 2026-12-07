import {
  controlSizes,
  popupRing,
  outlineButton,
  type NovaPatch,
} from "../../shared/nova.js"

export function applyPopoverNova({ set, sized }: NovaPatch) {
  set("trigger", outlineButton)
  for (const size of controlSizes)
    sized(size, "trigger", {
      height: "{sizes.control." + size + "}",
      minHeight: "{sizes.control." + size + "}",
      fontSize: size === "sm" ? "0.8rem" : "{fontSizes.md}",
    })

  set("closeTrigger", outlineButton)
  for (const size of controlSizes)
    sized(size, "closeTrigger", {
      height: "{sizes.control." + size + "}",
      minHeight: "{sizes.control." + size + "}",
      fontSize: size === "sm" ? "0.8rem" : "{fontSizes.md}",
    })

  set("body", { "&:empty": { display: "none" } })

  set("content", {
    border: 0,
    borderRadius: "{radii.lg}",
    rounded: "lg",
    boxShadow: popupRing + ", {shadows.overlay}",
    _open: { animation: "rd-shadcn-enter 100ms ease-out" },
  })

  set("content", {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    lineHeight: "20px",
  })

  set("title", {
    fontWeight: "medium",
    fontSize: "md",
    lineHeight: "20px",
    margin: 0,
  })

  set("description", {
    margin: "-8px 0 0",
    lineHeight: "20px",
  })

  set("body", { marginBlock: 0 })

  sized("md", "content", { padding: "10px" })
}
