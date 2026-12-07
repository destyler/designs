import { controlSizes, type NovaPatch } from "../../shared/nova.js"

export function applySliderNova({ set, sized, recipe }: NovaPatch) {
  for (const size of controlSizes) {
    sized(size, "root", {
      "--rd-slider-thumb": "{sizes.sliderThumb." + size + "}",
      "--rd-slider-track": "{sizes.sliderTrack." + size + "}",
    })
  }

  const horizontal = recipe.variants!.orientation!.horizontal

  horizontal.control = {
    ...horizontal.control,
    minHeight: "var(--rd-slider-track)",
  }

  set("track", { bg: "mutedSurface" })

  set("thumb", {
    border: "1px solid {colors.ring}",
    boxShadow: "none",
    _hover: { boxShadow: "0 0 0 3px {colors.ringHalf}" },
    _focusVisible: {
      outline: "2px solid transparent",
      boxShadow: "0 0 0 3px {colors.ringHalf}",
      _forcedColors: { outline: "2px solid Highlight", boxShadow: "none" },
    },
  })
}
