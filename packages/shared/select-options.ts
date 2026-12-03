/** A framework-independent selection item. */
export interface Option { value: string; label: string; disabled?: boolean }

/** Values are unique nonempty keys; every option also needs nonblank naming text. */
export function validateSelectOptions<T extends Option>(options: T[]): T[] {
  if (options.some(option => option.value === '')) {
    throw new Error('Ready Select: option.value must not be empty; empty string is reserved for no selection.');
  }
  const seen = new Set<string>();
  for (const option of options) {
    if (seen.has(option.value)) {
      throw new Error(`Ready Select: option.value must be unique; duplicate value ${JSON.stringify(option.value)}.`);
    }
    seen.add(option.value);
  }
  for (const option of options) {
    if (typeof option.label !== 'string' || option.label.trim() === '') {
      throw new Error('Ready Select: option.label must contain non-whitespace text.');
    }
  }
  return options;
}

/** Keep a requested controlled key until its async option becomes available. */
export function resolveSingleSelection(requested: string, options: readonly {value: string}[]) {
  return {
    requested,
    primitiveValue: requested ? [requested] : [],
    visibleValue: options.some(option => option.value === requested) ? requested : '',
  }
}

/** The consumer's single-select event exposes one scalar, never the primitive payload. */
export function toSingleSelection(values: readonly string[]): string {
  return values[0] ?? ''
}
