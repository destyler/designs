import { glyph, type NovaPatch } from "../../shared/nova.js"

export function applyCollapseNova({ set }: NovaPatch) {
  set("itemTrigger", {
    gap: "normal",
    padding: "10px 0",
    borderRadius: "{radii.lg}",
    border: "1px solid transparent",
  })

  set("itemContent", { padding: "0 0 10px" })

  set("itemIndicator", {
    color: "secondary",
    width: "16px",
    height: "16px",
    fontSize: 0,
    display: "grid",
    placeItems: "center",
    lineHeight: 0,
    "&::after": glyph("m6 9 6 6 6-6"),
  })
}
