import type { Style } from "@destyler-ui/system"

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
