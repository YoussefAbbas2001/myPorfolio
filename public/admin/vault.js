/**
 * Locks the GitHub editing token with the admin username and password, so it can live in the
 * public repo (public/admin/credentials.json) and still be useless to anyone without both.
 *
 *   key  = PBKDF2-SHA256(username + password, random salt, 600,000 rounds)
 *   data = AES-256-GCM(key, { token, username, analytics? })
 *
 * `analytics` is optional: { token } holds a read-only GoatCounter API key for /admin/analytics.
 *
 * The same file runs in the browser (admin login page) and in Node (npm run admin:setup, tests).
 * Its safety rests on the password: use a long one you don't use anywhere else.
 */

export const ITERATIONS = 600_000;

const encoder = new TextEncoder();
const toBase64 = (bytes) => btoa(String.fromCharCode(...bytes));
const fromBase64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

async function deriveKey(username, password, salt, iterations) {
  const material = await crypto.subtle.importKey(
    'raw',
    encoder.encode(`${username.trim().toLowerCase()}\n${password}`),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

/**
 * Encrypt a token. Returns the JSON object to save as credentials.json.
 * `extra` is merged into the encrypted payload, e.g. { analytics: { token: '...' } }.
 */
export async function seal(token, username, password, iterations = ITERATIONS, extra = {}) {
  if (!token || !username?.trim() || !password) throw new Error('Token, username and password are all required');
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(username, password, salt, iterations);
  const plain = encoder.encode(JSON.stringify({ ...extra, token, username: username.trim() }));
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain));
  return {
    version: 1,
    kdf: 'PBKDF2-SHA256',
    cipher: 'AES-256-GCM',
    iterations,
    salt: toBase64(salt),
    iv: toBase64(iv),
    data: toBase64(data),
  };
}

/** Decrypt with a username and password. Throws "Wrong username or password" if either is wrong. */
export async function open(vault, username, password) {
  if (vault?.version !== 1) throw new Error('Unknown credentials file version');
  const key = await deriveKey(username, password, fromBase64(vault.salt), vault.iterations);
  try {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(vault.iv) }, key, fromBase64(vault.data));
    return JSON.parse(new TextDecoder().decode(plain));
  } catch {
    throw new Error('Wrong username or password');
  }
}
