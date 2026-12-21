/**
 * Analytics: one entry point for the dashboard. Pick a provider by id from src/data/analytics.json.
 * Add a provider: implement AnalyticsProvider (see types.ts and goatcounter.ts) and add it to `providers`.
 */
import { goatcounter } from './goatcounter.ts';
import type { AnalyticsProvider } from './types.ts';

export const providers: Record<string, AnalyticsProvider> = { goatcounter };

export function getProvider(id: string): AnalyticsProvider | null {
  return providers[id] ?? null;
}

export * from './types.ts';
export * from './range.ts';
export * from './summary.ts';
