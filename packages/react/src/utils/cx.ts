/** Join only author-provided class names, not arbitrary DOM data. */
export function cx(...values: (string | undefined)[]): string | undefined {
  return values.filter(Boolean).join(" ") || undefined
}
