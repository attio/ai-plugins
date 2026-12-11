---
name: handle-webhooks-and-events
description: Writes Attio app webhook handlers (`*.webhook.ts`) and connection events (`*.event.ts`) with createWebhookHandler, signature checks using crypto.subtle or timingSafeEqual, kv deduplication and cleanup on uninstall. Use when an app receives vendor webhooks, handles connection-added or connection-removed, or uses kv.
user-invocable: false
---

# Handle webhooks and connection events

Other skills own their parts: `build-workflow-blocks` (a trigger block's `activate`, `trigger` and `deactivate`), `write-api-client` (vendor calls, connections) and `add-app-logging`.

## 1. Read first

- **Docs:** `/sdk/server/webhooks/webhook-handlers`, `/sdk/guides/receiving-http-requests`, `/sdk/server/events/connection-added`, `/sdk/server/events/connection-removed`, `/sdk/guides/cleaning-up-on-uninstall`, `/sdk/server/kv-store`, `/sdk/server/timing-safe-equal`, `/sdk/server/available-globals`.
- **Types:** `node_modules/attio/dist/types/server/webhook-handlers.d.ts` and `kv-store.d.ts`, which also declare `listWebhookHandlers()`, `getWebhookHandler(id)` and `kv.mget(keys)`.
- **The vendor's webhook docs:** the signing scheme and header, the retry policy, a stable event or delivery id, and whether an account gets one webhook URL or many.

## 2. Put each resource where its cleanup runs

| The webhook serves                                         | Create it in                             | Delete it in                                       |
| ---------------------------------------------------------- | ---------------------------------------- | -------------------------------------------------- |
| One connection, such as an account-wide event feed         | `connection-added`                       | `connection-removed`                               |
| One workflow                                               | The trigger block's `activate`           | The same block's `deactivate`                      |
| Many workflows, when the vendor allows one URL per account | `connection-added`, plus a `kv` registry | `connection-removed`; `deactivate` drops its entry |

- **Clean up trigger block webhooks in `deactivate`, not `connection-removed`.** Attio also calls `connection-removed` when a member reconnects, which would otherwise stop live workflows from triggering.
- **There's no uninstall event.** On uninstall, Attio pauses every live workflow that uses the app and calls `deactivate` for each trigger block, waiting up to 10 minutes. Then it removes every connection, calling `connection-removed` for each.
- For the third row, read [references/shared-vendor-url.md](references/shared-vendor-url.md) first.

## 3. Connection events

Read [references/connection-events.md](references/connection-events.md) before you change either event.

Both events run for every connection the app defines (both user and workspace). Check `connection.ownedBy.type` and return early for connection types the handler doesn't manage.

**`connection-added`** runs before Attio saves the connection. If it throws, the connection isn't created.

- **Use the `connection` argument.** Connection getters don't see the new connection yet.
- Key stored state by `connection.ownedBy` (the workspace, or the member for a user connection), which both events receive.
- Check the credential with one cheap authenticated call. If the vendor rejects it, throw an `Error` whose message says what to do.
- If a step fails after the vendor webhook or the Attio handler exists, delete what you created before you throw.
- Keep optional setup non-fatal: if the app works without the webhook, log the failure and let the connection save.
- Save what cleanup needs: the vendor's webhook id with `updateWebhookHandler(id, {externalWebhookId})`, and the handler's id in `kv`. `listWebhookHandlers()` returns every handler in the installation (including other members' handlers), so it can't tell you which one belongs to this connection.

**`connection-removed`** runs before Attio deletes the connection, in three cases:

- **A member removes the connection.** If the handler throws or times out, the connection isn't removed.
- **A member reconnects.** Attio calls `connection-removed` with the old connection, then `connection-added` with the new one. If it throws, the reconnect fails. Members usually reconnect because the old credential stopped working.
- **The workspace uninstalls the app.** If it throws, Attio calls it again, up to 5 attempts at least 30 seconds apart, then removes the connection anyway. A timeout isn't retried. If the member who created the connection is no longer active, or an OAuth token can't be refreshed, Attio removes the connection without calling `connection-removed`.

So throw only when another attempt could succeed:

- **Treat the vendor's `404`, `401` and `403` as done.** The webhook is already gone, or the credential is revoked and nothing will work with it. Throwing would stop the member from removing or replacing it.
- **Throw for a `5xx`, a `429` or a network error,** before you delete the handler or the `kv` entry, so the next attempt can still find the vendor's webhook id.
- **Make every step safe to repeat.**

## 4. Webhook handlers

- **Verify first.** Read the body once with `await req.text()`, verify it, then `JSON.parse` the same string. If the check fails, return `401` and do nothing else. App Store review requires every incoming webhook to be verified (`/share/code-review`). Read [references/verifying-deliveries.md](references/verifying-deliveries.md) before you write the check: the runtime's `crypto` is partial.
- **Only `POST` requests reach a handler,** so skip checking `req.method`. A vendor that verifies a URL with `GET` can't use one.
- **Return a `Response` on every path.** If the handler throws or returns anything else, Attio responds to the vendor with a `500`.
- **`req.url` is a path with its query string,** so `new URL(req.url)` throws. Parse it with a base: `new URL(req.url, "https://webhook.invalid")`.
- **The `Request` is partial.** There's no `clone()` or `formData()`, and the body can be read once. Parse a form-encoded body with `new URLSearchParams(await req.text())`.
- **Await all work before you return.** Work left running after the `Response` may be dropped, and the handler stops after 30 seconds.
- **Deduplicate** on the vendor's event id with `kv`. Read [references/deliveries-and-kv.md](references/deliveries-and-kv.md) for status codes, redelivery and the limits of `kv`.

```ts
// src/app/webhooks/acme-events.webhook.ts
export default async function acmeEvents(req: Request): Promise<Response> {
  const body = await req.text();
  if (!(await verifyAcmeDelivery(req, body))) return new Response(null, { status: 401 });

  const event = parseAcmeEvent(body); // null when the body is malformed or the type is ignored
  if (event === null || (await wasProcessed(event.id))) return new Response(null, { status: 200 });

  await handleAcmeEvent(event);
  await markProcessed(event.id);
  return new Response(null, { status: 200 });
}
```

## 5. Before you finish

If the app has tests, cover the verifier (valid, tampered body, wrong secret, missing header, bad encoding) and the failure paths of both connection events. Tell the user how to try it: connect, trigger a vendor event, reconnect, disconnect, then check the vendor's webhook list and the app's logs.
