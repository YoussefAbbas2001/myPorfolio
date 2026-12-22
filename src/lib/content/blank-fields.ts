/**
 * The /admin editor saves empty optional fields as '' or null instead of leaving them out.
 * This removes them, at any depth, so an empty field means the same as a missing one.
 * List items are kept, so a blank item is still reported.
 */
export function withoutBlankFields(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(withoutBlankFields);
  if (value === null || typeof value !== 'object' || Object.getPrototypeOf(value) !== Object.prototype) return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, v]) => v !== null && v !== undefined && !(typeof v === 'string' && v.trim() === ''))
      .map(([k, v]) => [k, withoutBlankFields(v)]),
  );
}
