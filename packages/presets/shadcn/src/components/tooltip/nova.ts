import {
  controlSizes,
  outlineButton,
  type NovaPatch,
} from "../../shared/nova.js"

export function applyTooltipNova({ set, sized }: NovaPatch) {
  set("trigger", outlineButton)
  for (const size of controlSizes)
    sized(size, "trigger", {
      height: "{sizes.control." + size + "}",
      minHeight: "{sizes.control." + size + "}",
      fontSize: size === "sm" ? "0.8rem" : "{fontSizes.md}",
    })

  set("content", {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    position: "relative",
    "&::after": {
      content: '""',
      position: "absolute",
      width: "10px",
      height: "10px",
      borderRadius: "2px",
      backgroundColor: "{colors.foreground}",
      left: "50%",
      top: "-4px",
      transform: "translateX(-50%) rotate(45deg)",
      pointerEvents: "none",
    },
    '&[data-placement^="top"]::after': { top: "auto", bottom: "-4px" },
    '&[data-placement^="left"]::after': {
      left: "auto",
      right: "-4px",
      top: "50%",
      transform: "translateY(-50%) rotate(45deg)",
    },
    '&[data-placement^="right"]::after': {
      left: "-4px",
      top: "50%",
      transform: "translateY(-50%) rotate(45deg)",
    },
  })
}
