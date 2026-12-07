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

export const otpInputRecipe = {
  slots: ["root", "label", "control", "input"],
  base: {
    root: grid,
    label,
    control: { ...flex, gap: 0, flexWrap: "nowrap" },
    input: {
      ...control,
      position: "relative",
      lineHeight: "20px",
      transitionProperty: "all",
      transitionDuration: "150ms",
      outline: "none",
      borderRadius: 0,
      borderInlineEndWidth: 0,
      "&:first-of-type": {
        borderStartStartRadius: "{radii.md}",
        borderEndStartRadius: "{radii.md}",
      },
      "&:last-of-type": {
        borderStartEndRadius: "{radii.md}",
        borderEndEndRadius: "{radii.md}",
        borderInlineEndWidth: "1px",
      },
      _focusVisible: { ...focus, position: "relative", zIndex: 1 },
      textAlign: "center",
      px: "xs",
      fontVariantNumeric: "tabular-nums",
    },
  },
  variants: {
    size: Object.fromEntries(
      (["sm", "md", "lg"] as const).map((t) => [
        t,
        {
          input: {
            width: "{sizes.control." + t + "}",
            minHeight: "{sizes.control." + t + "}",
            height: "{sizes.control." + t + "}",
            fontSize: t,
          },
        },
      ]),
    ),
  },
  defaultVariants,
} satisfies Recipe
