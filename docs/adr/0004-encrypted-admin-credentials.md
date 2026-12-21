# 0004. Admin sign-in with an encrypted credentials file

- Status: accepted
- Date: 2026-12-21 (recorded; the choice predates this record)

## Context

The admin editor needs a GitHub token to commit. A static site can't keep a secret on a server, and asking the owner
to paste a token on every device is error-prone.

## Decision

`npm run admin:setup` encrypts the token with the owner's username and password (PBKDF2-SHA256, 600,000 rounds,
then AES-256-GCM, in `public/admin/vault.js`) and writes `public/admin/credentials.json`, which is committed.
Signing in at /admin decrypts it in the browser. The encrypted payload can carry more secrets: it now also holds
the read-only analytics key (`npm run admin:analytics` adds or replaces it without touching the GitHub token).

## Consequences

- One password unlocks editing and analytics on any device; nothing secret is stored in plain text.
- Security rests on the password's strength, since the file is public. Use a long, unique one.
- Revoking access: delete the token on GitHub (and the key in GoatCounter); re-run setup to change the password.
