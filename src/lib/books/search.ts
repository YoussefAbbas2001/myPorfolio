/** Text search for the bookshelf. Runs in the browser over text prepared at build time. */

/** Lower case, without accents or punctuation, so "Poincaré" matches "poincare" and "z transform" matches "z-Transform". Keeps + and # for C++ and C#. */
export const normalizeText = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^\p{L}\p{N}+#]+/gu, ' ')
    .trim();

/** Everything a visitor might type to find a book, joined into one normalized string. */
export const searchText = (parts: (string | number | undefined | null)[]): string => normalizeText(parts.filter((p) => p != null && p !== '').join(' '));

/** True when every word of the query appears, in any order. An empty query matches everything. */
export function matchesQuery(text: string, query: string): boolean {
  const q = normalizeText(query);
  return q === '' || q.split(' ').every((word) => text.includes(word));
}
