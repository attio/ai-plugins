# Responses, redelivery and `kv`

Read this file when you choose what a webhook handler returns, deduplicate deliveries, or store anything in `kv`.

Docs: `/sdk/guides/receiving-http-requests`, `/sdk/server/kv-store`.

## Status codes

Most vendors retry anything that isn't `2xx`, and some disable a webhook after too many failures.

| The delivery                                                                        | Return                                      |
| ----------------------------------------------------------------------------------- | ------------------------------------------- |
| Fails verification                                                                  | `401`, and do nothing else                  |
| Is verified but can never succeed: malformed body, unknown or ignored event type    | `2xx`, and log why                          |
| Was processed, now or earlier                                                       | `2xx`                                       |
| Hit a failure a redelivery can fix, such as the Attio API or `kv` being unavailable | `5xx`, only if every step is safe to repeat |

- **A throw becomes a `500`,** so catch errors you can classify and return the code you mean.
- **A deleted handler responds with `404`.** If a vendor keeps sending to that URL, delete its webhook on the vendor side too.
- **Attio rate-limits deliveries to each handler and each workspace.** A vendor that sends a large burst relies on its own retries, so redelivery must be safe.

## Deduplicate

- Check `kv` for the vendor's event or delivery id before you act, and set it after the work succeeds, with `ttlInSeconds` longer than the vendor's retry window.
- Two identical deliveries arriving at the same time can both pass the check, because `kv` has no compare-and-swap. If acting twice does real harm, make the action idempotent too, such as an upsert on a matching attribute rather than a create.
- If the vendor sends no id, use `crypto.subtle.digest("SHA-256", ...)` of the verified body.

```ts
// src/acme/processed-events.ts
import { kv } from "attio/server";

const processedKey = (eventId: string) => `acme:processed:${eventId}`;
const ACME_RETRY_WINDOW_SECONDS = 3 * 24 * 60 * 60; // Acme retries for up to 3 days

export const wasProcessed = async (eventId: string) => (await kv.get(processedKey(eventId))) !== null;

export const markProcessed = (eventId: string) =>
  kv.set(processedKey(eventId), true, { ttlInSeconds: ACME_RETRY_WINDOW_SECONDS });
```

## `kv`

- **It belongs to the installation.** Every workspace has its own store, so keys don't need the workspace id. Members share it, so per-member data needs the member's id in the key.
- **Values are any JSON value** (`KVSerializable` in the types). `get` returns `{value} | null` with an untyped value, so validate it before use.
- **You can't list keys.** To enumerate entries, keep an index under its own key.
- **There's no compare-and-swap.** A read-modify-write (such as appending to a stored list) can lose updates when two run concurrently. Prefer one key per item, and say in a comment where a race remains.
- **Calls can reject.** In a webhook handler that usually means a `5xx`, so the vendor retries. In `connection-removed`, throw before deleting anything.
- Never log a value read from a key that holds a secret.
