# Connection events

Read this file when you add or change `connection-added.event.ts` or `connection-removed.event.ts`.

Docs: `/sdk/server/events/events`, `/sdk/server/events/connection-added`, `/sdk/server/events/connection-removed`, `/sdk/guides/cleaning-up-on-uninstall`, `/sdk/server/webhooks/create-webhook-handler`, `/sdk/server/webhooks/update-webhook-handler`, `/sdk/server/webhooks/delete-webhook-handler`, `/sdk/server/kv-store`.

## When each event runs

| What happens                     | Events, in order                                                                                 | If `connection-removed` throws                                  |
| -------------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| A member connects                | `connection-added` (new)                                                                         | -                                                               |
| A member removes a connection    | `connection-removed` (old)                                                                       | The connection stays, and the member sees an error              |
| A member reconnects              | `connection-removed` (old), then `connection-added` (new), then Attio deletes the old connection | The reconnect fails, and the old connection stays               |
| The workspace uninstalls the app | `deactivate` for each live trigger, then `connection-removed` for each connection                | Retried up to 5 times (at least 30 seconds apart), then removed |

- If `connection-added` throws during a reconnect, the old connection stays, but `connection-removed` has already run for it. So `connection-added` should roll back cleanly and throw only when the credential is bad.
- During uninstall, `connection-removed` doesn't run when the member who created the connection is no longer active, or when an OAuth token can't be refreshed. Rely on it only for tidying up the vendor side.

## The `connection` argument

- Both events run for every connection the app defines. `connection.ownedBy.type` is `"workspace"` or `"user"`.
- Key stored state by `connection.ownedBy`, which both events receive: a workspace has one workspace connection, and a member has one user connection.
- Scope user-connection state per member so each member's disconnect only cleans up their own webhooks.
- `connection.value` is the token or secret. Never log it or put it in a thrown message.
- Pass `connection` to the API client rather than calling a getter (`write-api-client` skill).

## Example

A vendor, Acme, gives each API key its own webhook and returns a signing secret when you create it. The Acme client functions return `{type: "ok", ...}` or a failure type. Adjust paths to the app's layout.

```ts
// src/acme/webhook-records.ts
import { kv } from "attio/server";
import type { Connection } from "attio/server";

export type AcmeWebhookRecord = { webhookHandlerId: string; signingSecret: string };

/** The same in connection-added and connection-removed. */
export const ownerOf = ({ ownedBy }: Connection) => `${ownedBy.type}:${ownedBy.id}`;

const recordKey = (owner: string) => `acme:webhook:${owner}`;

export async function getAcmeWebhookRecord(owner: string): Promise<AcmeWebhookRecord | null> {
  const value = (await kv.get(recordKey(owner)))?.value;
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const { webhookHandlerId, signingSecret } = value;
  if (typeof webhookHandlerId !== "string" || typeof signingSecret !== "string") return null;
  return { webhookHandlerId, signingSecret };
}

export const saveAcmeWebhookRecord = (owner: string, record: AcmeWebhookRecord) => kv.set(recordKey(owner), record);

export const deleteAcmeWebhookRecord = (owner: string) => kv.delete(recordKey(owner));
```

```ts
// src/app/events/connection-added.event.ts
export default async function connectionAdded({ connection }: { connection: Connection }) {
  const account = await getAcmeAccount(connection);
  if (account.type === "unauthorized") {
    throw new Error("Acme didn't accept this API key. Copy a new key from Acme and connect again.");
  }
  if (account.type !== "ok") {
    throw new Error("Couldn't reach Acme. Try connecting again in a few minutes.");
  }

  const handler = await createWebhookHandler({ fileName: "acme-events" });
  const url = new URL(handler.url);
  url.searchParams.set("owner", ownerOf(connection));

  const webhook = await createAcmeWebhook(connection, { url: url.toString() });
  if (webhook.type !== "ok") {
    await deleteWebhookHandler(handler.id);
    throw new Error("Couldn't set up Acme webhooks. Try connecting again in a few minutes.");
  }

  try {
    await updateWebhookHandler(handler.id, { externalWebhookId: webhook.id });
    await saveAcmeWebhookRecord(ownerOf(connection), {
      webhookHandlerId: handler.id,
      signingSecret: webhook.signingSecret,
    });
  } catch (error) {
    await deleteAcmeWebhook(connection, webhook.id);
    await deleteWebhookHandler(handler.id);
    throw error;
  }
}
```

```ts
// src/app/events/connection-removed.event.ts
export default async function connectionRemoved({ connection }: { connection: Connection }) {
  const record = await getAcmeWebhookRecord(ownerOf(connection));
  if (record === null) return; // Nothing was set up, or an earlier attempt finished.

  const handlers = await listWebhookHandlers();
  const handler = handlers.find(({ id }) => id === record.webhookHandlerId);

  if (handler?.externalWebhookId) {
    const result = await deleteAcmeWebhook(connection, handler.externalWebhookId);
    if (result.type === "retryable") {
      // Throw before deleting anything, so the next attempt can still find the webhook id.
      throw new Error("Couldn't remove the Acme webhook. Try again in a few minutes.");
    }
    // "ok", "not-found" and "unauthorized" all leave nothing more to do.
  }

  if (handler) await deleteWebhookHandler(handler.id);
  await deleteAcmeWebhookRecord(ownerOf(connection));
}
```

- The `owner` query parameter tells the webhook handler whose secret to check. It isn't a secret: the signature is.
- `deleteWebhookHandler` throws for an id that's already gone, so the example checks `listWebhookHandlers()` first.
- Errors from `createWebhookHandler` and other SDK calls include Attio's raw response body in their message—don't surface them directly to the member.
