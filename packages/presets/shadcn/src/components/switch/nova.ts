import { type NovaPatch } from "../../shared/nova.js"

export function applySwitchNova({ set, sized, recipe }: NovaPatch) {
  set("control", { boxShadow: "none" })

  for (const size of ["sm", "md", "lg"]) {
    sized(size, "root", { minH: 0 })
  }

  // The inherited combined selector must not be nested: appending
  // a checked predicate to a comma-separated selector would match one
  // unchecked branch. Keep the measured visual control as the target.
  const root = recipe.base?.root
  if (root)
    delete root[
      '&:has(input[aria-invalid=true]) [data-part="control"], &[data-invalid] [data-part="control"]'
    ]
  const invalidChoice = {
    borderColor: "{colors.invalidBorder}",
    boxShadow: "0 0 0 3px {colors.invalidRing}",

    _forcedColors: { outline: "1px solid CanvasText", boxShadow: "none" },
  }
  set("root", {
    '&[data-invalid] [data-part="control"]': invalidChoice,
    '&:has(input[aria-invalid=true]) [data-part="control"]': invalidChoice,
    '&[data-invalid]:has(input:focus-visible) [data-part="control"]': {
      ...invalidChoice,
      _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
    },
  })

  set("label", { _invalid: { color: "{colors.destructive}" } })
}
