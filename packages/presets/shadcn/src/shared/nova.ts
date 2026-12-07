import type { RecipePatch, Style } from "@destyler-ui/system"
/** Recipe-local patch operations: component styles cannot modify another family. */
export interface NovaPatch {
  recipe: RecipePatch
  set: (slot: string, values: Style) => void
  sized: (size: string, slot: string, values: Style) => void
}

export function createNovaPatch(recipe: RecipePatch): NovaPatch {
  return {
    recipe,
    set(slot, values) {
      recipe.base = {
        ...recipe.base,
        [slot]: { ...recipe.base?.[slot], ...values },
      }
    },
    sized(size, slot, values) {
      const styles = recipe.variants!.size![size]
      styles[slot] = { ...styles[slot], ...values }
    },
  }
}
export const controlSizes = ["sm", "md", "lg"] as const
export const popupRing =
  "0 0 0 1px color-mix(in oklch,{colors.foreground} 10%,transparent)"
export const outlineButton: Style = {
  boxSizing: "border-box",
  display: "inline-flex",
  justifyContent: "center",
  alignItems: "center",
  gap: "6px",
  border: "1px solid {colors.outlineButtonBorder}",
  borderRadius: "{radii.lg}",
  boxShadow: "none",
  backgroundColor: "{colors.outlineButtonSurface}",
  color: "{colors.foreground}",
  padding: "0 10px",
  fontSize: "{fontSizes.md}",
  fontWeight: "medium",
  lineHeight: "20px",
  whiteSpace: "nowrap",
  _hover: {
    backgroundColor: "{colors.outlineButtonHover}",
    color: "{colors.foreground}",
  },
  "&[aria-expanded=true]": {
    backgroundColor: "{colors.outlineButtonExpanded}",
    color: "{colors.foreground}",
  },
}
// Exact Lucide line geometry used by upstream, rendered as a CSS mask so
// the same vector works in all four native adapters without an icon runtime.
export function glyph(path: string, size = "16px"): Style {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    path +
    '"/></svg>'
  return {
    content: '""',
    display: "block",
    width: size,
    height: size,
    backgroundColor: "currentColor",
    maskImage: 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")',
    maskSize: "contain",
    maskRepeat: "no-repeat",
    maskPosition: "center",
  }
}
