// Ignore saved records that no longer match the expected data shape.
export function hasStringFields(value: unknown, keys: string[]): value is Record<string, string> {
  return (
    typeof value === 'object' &&
    value !== null &&
    keys.every((key) => typeof (value as Record<string, unknown>)[key] === 'string')
  );
}
