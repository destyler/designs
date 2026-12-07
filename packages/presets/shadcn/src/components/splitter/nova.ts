import { type NovaPatch } from "../../shared/nova.js"

export function applySplitterNova({ set, recipe }: NovaPatch) {
  delete recipe.base?.resizeTrigger?.[
    "&:is(:hover, :focus-visible):not([data-disabled])"
  ]

  set("resizeTrigger", {
    color: "{colors.hairline}",
    zIndex: 1,
    outline: "none",
    "&:hover:not([data-disabled])": { color: "{colors.hairline}" },
    "&:focus-visible:not([data-disabled])": { color: "{colors.hairline}" },
    _focusVisible: {
      outline: "2px solid transparent",
      outlineOffset: "2px",
      "&:not([data-rd-pointer-focus])::before": {
        boxShadow: "0 0 0 1px {colors.ring}",
        _forcedColors: {
          outline: "1px solid Highlight",
          boxShadow: "none",
        },
      },
    },
    "&::after": {
      content: '""',
      position: "absolute",
      width: "4px",
      height: "24px",
      borderRadius: "{radii.lg}",
      backgroundColor: "{colors.hairline}",
      _forcedColors: { backgroundColor: "ButtonText" },
    },
  })

  // Only the one-pixel divider consumes layout space. Keep the full 24px
  // pointer target by overlapping half of it into each adjacent pane.
  const splitterOrientation = recipe.variants!.orientation!

  splitterOrientation.horizontal.resizeTrigger!.marginInline = "-11.5px"

  splitterOrientation.vertical.resizeTrigger!.marginBlock = "-11.5px"

  splitterOrientation.horizontal.root![
    '& [data-scope="splitter"][data-part="root"]'
  ] = { minBlockSize: "calc(8rem - 2px)" }

  splitterOrientation.vertical.resizeTrigger!["&::after"] = {
    width: "24px",
    height: "4px",
  }
}
