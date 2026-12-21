/**
 * Turn what the owner typed in the "Site code" field into a GoatCounter address.
 * Accepts the code ("abc"), the address ("https://abc.goatcounter.com" or ".../count"),
 * or the whole snippet GoatCounter shows (<script data-goatcounter="https://abc.goatcounter.com/count" …>).
 */
export function goatcounterEndpoint(code: string, endpoint = ''): string | null {
  const own = endpoint.trim().replace(/\/count\/?$/, '').replace(/\/$/, '');
  if (own) return own;
  const text = code.trim();
  if (!text) return null;
  const fromUrl = /([a-z0-9-]+)\.goatcounter\.com/i.exec(text)?.[1];
  if (fromUrl) return `https://${fromUrl.toLowerCase()}.goatcounter.com`;
  if (/^[a-z0-9-]+$/i.test(text)) return `https://${text.toLowerCase()}.goatcounter.com`;
  return null;
}
