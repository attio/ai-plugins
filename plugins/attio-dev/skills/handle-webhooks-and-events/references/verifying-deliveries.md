# Verifying deliveries and the runtime `crypto`

Read this file when writing or changing webhook, trigger or finish request verification, or any server code using `crypto`, `timingSafeEqual`, `atob` or `TextDecoder`.

Docs: `/sdk/server/available-globals`, `/sdk/server/timing-safe-equal`, `/share/code-review`.

## Pick the vendor's scheme

Use what the vendor documents, in this order of preference:

1. **An HMAC signature** of the body, in a header such as `X-Acme-Signature`. Verify it with `crypto.subtle.verify`.
2. **A shared secret** the vendor echoes back, such as a token header you chose when you registered the webhook. Compare it with `timingSafeEqual` from `attio/server`.
3. **A secret token in the URL** you registered, as a last resort. Compare it with `timingSafeEqual` too, and never log `req.url`.

- **Verify the raw body.** Parsing and re-serializing JSON changes the bytes, so the signature won't match.
- **Store secrets where only the server can read them.** A secret per connection goes in `kv`. One secret for the whole app goes in an environment variable (`build-app` skill). Never in block config or workspace settings.
- **Generate a secret** with `crypto.randomUUID()`. Join two for more length. `crypto.getRandomValues()` doesn't exist on the server.
- **Verify requests cryptographically rather than by IP.** Sender IP headers aren't forwarded to webhook handlers.
- **A trigger or finish handler returns `{type: "no-op"}` for a failed check,** not a `401`.

## What the server `crypto` can do

The server runtime provides a partial Web Crypto `crypto` global. It's part of Attio's runtime rather than the `attio` package, so it behaves the same across app versions.

| Works                                                          | Doesn't                                                                                     |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `crypto.randomUUID()`                                          | `crypto.getRandomValues()`: not defined, so it throws a `TypeError` although it type-checks |
| `crypto.subtle.importKey("raw", ...)` for HMAC keys            | `encrypt`, `decrypt`, `exportKey`, `deriveKey`, `deriveBits`, `wrapKey`, `unwrapKey`        |
| `crypto.subtle.sign` and `crypto.subtle.verify` with `"HMAC"`  | `generateKey` for key pairs such as RSA or ECDSA                                            |
| `crypto.subtle.digest("SHA-256", ...)`                         | Reading a key's `type`, `algorithm` or `usages`: the key is an opaque handle                |
| `crypto.subtle.generateKey` for secret keys, such as HMAC keys | Node's `crypto` module, and npm packages that need it or `getRandomValues`                  |

- **If a vendor signs with a public key** (ECDSA or Ed25519), test key import and verification in a development workspace before building on it.
- **A failed `crypto.subtle` call rejects with a string, not an `Error`,** so there's no `error.name` to check. Log it as a string.

## Bytes without `Buffer`

There's no `Buffer`. Rewrite Node examples with these:

- **Text to bytes:** `new TextEncoder().encode(text)`.
- **Bytes to text:** `new TextDecoder().decode(bytes)`. It only accepts a `Uint8Array`, so wrap an `ArrayBuffer` first: `decode(new Uint8Array(buffer))`. Passing an `ArrayBuffer` directly throws a `TypeError`.
- **Hex:** parse two characters at a time, after checking the length is even and every character is hex (example below).
- **Base64:** `Uint8Array.from(atob(value), (char) => char.charCodeAt(0))`. `atob` throws on invalid input, so catch it and treat the signature as invalid.
- **Base64url:** replace `-` with `+` and `_` with `/`, and pad with `=` to a multiple of 4, then decode as base64.

## Verify an HMAC signature

Decode the vendor's signature to bytes and let `crypto.subtle.verify` compare. It compares in constant time, so you don't need `timingSafeEqual` as well. Never compare hex or base64 strings with `===`. Strip any prefix the vendor adds, such as `sha256=`.

This verifies an HMAC-SHA256 signature sent as hex in `X-Acme-Signature`:

```ts
// src/acme/verify-signature.ts
const encoder = new TextEncoder();

export async function isValidAcmeSignature({
  body,
  signature,
  secret,
}: {
  body: string;
  signature: string | null;
  secret: string;
}): Promise<boolean> {
  const signatureBytes = signature === null ? null : hexToBytes(signature.replace(/^sha256=/, ""));
  if (signatureBytes === null) return false;

  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "verify",
  ]);
  return crypto.subtle.verify("HMAC", key, signatureBytes, encoder.encode(body));
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> | null {
  if (hex.length === 0 || hex.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(hex)) return null;
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}
```

Here is the check called by the webhook handler, which looks up the secret using the `owner` query parameter added in `connection-added`:

```ts
// src/acme/verify-delivery.ts
import { getAcmeWebhookRecord } from "./webhook-records";
import { isValidAcmeSignature } from "./verify-signature";

export async function verifyAcmeDelivery(req: Request, body: string): Promise<boolean> {
  const owner = new URL(req.url, "https://webhook.invalid").searchParams.get("owner");
  if (owner === null) return false;

  const record = await getAcmeWebhookRecord(owner);
  if (record === null) return false;

  return isValidAcmeSignature({
    body,
    signature: req.headers.get("x-acme-signature"),
    secret: record.signingSecret,
  });
}
```

`webhook-records.ts` is in [connection-events.md](connection-events.md).

## Check a shared secret

`timingSafeEqual` takes an `ArrayBuffer` or a view such as a `Uint8Array`, and throws a `TypeError` for a string. It throws a `RangeError` when the byte lengths differ, so compare lengths first. A length mismatch only reveals the length.

```ts
// src/acme/verify-token.ts
import { timingSafeEqual } from "attio/server";

const encoder = new TextEncoder();

export function isExpectedAcmeToken(received: string | null, expected: string): boolean {
  if (received === null) return false;
  const receivedBytes = encoder.encode(received);
  const expectedBytes = encoder.encode(expected);
  return receivedBytes.byteLength === expectedBytes.byteLength && timingSafeEqual(receivedBytes, expectedBytes);
}
```

## Timestamps and replays

Some vendors sign a timestamp with the body, such as `t=1765200000,v1=<hex>` over `` `${t}.${body}` ``. Verify the signature over exactly the string the vendor describes, then reject timestamps outside the vendor's tolerance window (often 5 minutes). Without a timestamp, deduplicating on the event id is the replay protection ([deliveries-and-kv.md](deliveries-and-kv.md)).
