/**
 * Numbers that change over time (inflation, fees, taxes, market rules), kept in src/data/egx-facts.json.
 * Change one there, or in /admin, and every chapter and figure that uses it follows.
 */
import data from '../../data/egx-facts.json' with { type: 'json' };

export interface Fact {
  key: string;
  label: string;
  value: number;
  unit: string;
  asOf: string;
  source: string;
}

export function fact(key: string): Fact {
  const found = data.facts.find((f) => f.key === key);
  if (!found) throw new Error(`EGX course: no fact called "${key}" in src/data/egx-facts.json`);
  return found;
}
