import type { AvatarProps } from "./types.js"

export function resolveAvatar({ alt, src, fallback, dot }: AvatarProps) {
  if (typeof alt !== "string" || (alt !== "" && alt.trim() === ""))
    throw new TypeError(
      'Ready Avatar: alt must be a non-blank label, or "" for a decorative avatar.',
    )

  const words = alt.trim().normalize("NFC").split(/\s+/)
  const initials = (
    words.length > 1
      ? [Array.from(words[0])[0], Array.from(words[words.length - 1])[0]].join(
          "",
        )
      : Array.from(words[0]).slice(0, 2).join("")
  ).toUpperCase()

  return {
    source: src?.trim() || undefined,
    label: alt ? [alt, dot?.trim()].filter(Boolean).join(", ") : undefined,
    dot: dot?.trim() || undefined,
    text: fallback?.trim() || initials || "?",
  }
}
