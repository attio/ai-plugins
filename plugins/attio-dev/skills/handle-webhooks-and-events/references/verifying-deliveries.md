# Verifying deliveries

Read this file when writing or changing webhook, trigger or finish request verification, or any server code using `crypto` or `timingSafeEqual`.

Docs: `/sdk/server/available-globals`, `/sdk/server/timing-safe-equal`, `/share/code-review`.

## Pick the vendor's scheme

Use what the vendor documents, in this order of preference:

1. **An HMAC signature** of the body, in a header such as `X-Acme-Signature`, sent as [hex](#hmac-signature-in-hex) or [base64](#hmac-signature-in-base64).
2. **A [shared secret](#shared-secret) the vendor echoes back,** such as a token header you chose when you registered the webhook.
3. **A secret token in the URL** you registered, as a last resort. Check it like a shared secret, and never log `req.url`.

- **Verify the raw body.** Parsing and re-serializing JSON changes the bytes, so the signature won't match.
- **Store secrets where only the server can read them.** A secret per connection goes in `kv`. One secret for the whole app goes in an environment variable (`build-app` skill). Never in block config or workspace settings.
- **Generate a secret** with `crypto.randomUUID()`. Join two for more length.
- **Verify requests cryptographically rather than by IP.** Sender IP headers aren't forwarded to webhook handlers.
- **A trigger or finish handler returns `{type: "no-op"}` for a failed check,** not a `401`.
- **Never compare signatures or secrets with `===`.** Use `timingSafeEqual` from `attio/server` or `crypto.subtle.verify`.

## The server runtime

The server runtime isn't Node. It has a partial Web Crypto `crypto` global, `TextEncoder`, `TextDecoder` and `atob`. Node examples need rewriting:

- **There's no `Buffer`.** Use `new TextEncoder().encode(text)` for bytes, and the patterns below for hex and base64.
- **`crypto.getRandomValues()` isn't defined,** although it type-checks. Calling it throws a `TypeError`.
- **Node's `crypto` module doesn't exist,** so npm packages that need it don't work.
- **A failed `crypto.subtle` call rejects with a string, not an `Error`.** Log it as a string.

## HMAC signature in hex

Sign the body, convert the result to hex, and compare it with the received signature. Strip any prefix the vendor adds, such as `sha256=`.

```ts
// src/acme/verify-signature.ts
import { timingSafeEqual } from "attio/server";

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
  if (signature === null) return false;

  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  const expected = encoder.encode(toHex(await crypto.subtle.sign("HMAC", key, encoder.encode(body))));
  const received = encoder.encode(signature.replace(/^sha256=/, "").toLowerCase());
  return received.byteLength === expected.byteLength && timingSafeEqual(received, expected);
}

function toHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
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

## HMAC signature in base64

Decode the signature and let `crypto.subtle.verify` compare it. `atob` throws on invalid input, so treat that as an invalid signature.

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
  const signatureBytes = signature === null ? null : fromBase64(signature);
  if (signatureBytes === null) return false;

  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "verify",
  ]);
  return crypto.subtle.verify("HMAC", key, signatureBytes, encoder.encode(body));
}

function fromBase64(value: string): Uint8Array<ArrayBuffer> | null {
  try {
    return Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
  } catch {
    return null;
  }
}
```

## Shared secret

`timingSafeEqual` takes bytes, not strings, and throws a `RangeError` when the lengths differ, so encode both and compare lengths first.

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
