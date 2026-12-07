import type { Recipe } from "@destyler-ui/system"
import {
  label,
  focus,
  disabled,
  control,
  grid,
  flex,
  size,
  defaultVariants,
} from "../../shared/form.js"

export const colorPickerRecipe = {
  slots: [
    "root",
    "control",
    "valueSwatch",
    "swatchGroup",
    "swatchTrigger",
    "label",
    "input",
  ],
  base: {
    root: { ...grid, justifyItems: "start" },
    label,
    control: flex,
    swatchGroup: flex,
    input: {
      ...control,
      width: "10ch",
      fontFamily: "ui-monospace,monospace",
    },
    valueSwatch: {
      boxSizing: "border-box",
      border: "1px solid {colors.hairline}",
      rounded: "md",
    },
    swatchTrigger: {
      boxSizing: "border-box",
      border: "1px solid {colors.hairline}",
      rounded: "md",
      background: "var(--color)",
      cursor: "pointer",
      padding: 0,
      '&[aria-pressed="true"]': {
        outline: "2px solid {colors.primary}",
        outlineOffset: "1px",
      },
      _focusVisible: focus,
      _disabled: disabled,
    },
  },
  variants: {
    size: Object.fromEntries(
      (["sm", "md", "lg"] as const).map((t) => [
        t,
        {
          input: { minHeight: "{sizes.control." + t + "}", fontSize: t },
          valueSwatch: {
            width: "{sizes.control." + t + "}",
            height: "{sizes.control." + t + "}",
          },
          swatchTrigger: {
            width: "{sizes.control." + t + "}",
            height: "{sizes.control." + t + "}",
          },
        },
      ]),
    ),
  },
  defaultVariants,
} satisfies Recipe
