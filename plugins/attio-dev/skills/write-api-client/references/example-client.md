# Example client

Read this file before you write a new vendor client, or change how a client maps errors or reads its connection.

Docs: `/sdk/guides/making-http-requests`, `/sdk/guides/authenticating-to-external-services`, `/sdk/server/connections/get-workspace-connection`, `/sdk/server/connections/get-user-connection`, `/sdk/server/available-globals`.

The vendor is a made-up email tool, Example. Adjust the paths and result type to the app's, and the statuses, error body and pagination to what the real vendor documents.

## The error union

```ts
// src/example/errors.ts
export type Result<V, E> = { ok: true; value: V } | { ok: false; error: E };

export type ExampleError =
  | { code: "UNAUTHORIZED" } // 401: reconnecting fixes it
  | { code: "FORBIDDEN"; missingScopes: Array<string> } // 403: reconnecting the same account doesn't
  | { code: "NOT_FOUND" }
  | { code: "RATE_LIMITED"; retryAfterSeconds: number | null }
  | { code: "INVALID_REQUEST"; vendorCode: string | null }
  | { code: "SERVICE_UNAVAILABLE" } // 5xx
  | { code: "TIMED_OUT" }
  | { code: "NETWORK_ERROR" }
  | { code: "UNEXPECTED_RESPONSE" }; // the body didn't match our schema: a bug in the app
```

Add a code only when the user or the code should do something different.

## The client

`request` takes the connection as an argument, so it never reads one itself and its `try` can't catch the getter's `AttioError`.

```ts
// src/example/client.ts
import type { Connection } from "attio/server";
import { z } from "zod";

import type { ExampleError, Result } from "./errors";

const BASE_URL = "https://api.example.com/v2";
const REQUEST_TIMEOUT_MS = 10_000;

const ErrorBodySchema = z.object({
  error: z.object({ code: z.string(), missing_scopes: z.array(z.string()).optional() }),
});

async function errorFromResponse(response: Response): Promise<ExampleError> {
  // Read the body only to map it. Never log it or put it in an error.
  const body = ErrorBodySchema.safeParse(await response.json().catch(() => null));
  const vendorError = body.success ? body.data.error : null;
  switch (response.status) {
    case 401:
      return { code: "UNAUTHORIZED" };
    case 403:
      return { code: "FORBIDDEN", missingScopes: vendorError?.missing_scopes ?? [] };
    case 404:
      return { code: "NOT_FOUND" };
    case 429: {
      const retryAfter = Number(response.headers.get("retry-after"));
      return { code: "RATE_LIMITED", retryAfterSeconds: retryAfter > 0 ? retryAfter : null };
    }
    default:
      return response.status >= 500
        ? { code: "SERVICE_UNAVAILABLE" }
        : { code: "INVALID_REQUEST", vendorCode: vendorError?.code ?? null };
  }
}

/** The only `fetch` for Example. Validates the body against `schema`. */
export async function request<T>(
  connection: Connection,
  path: string,
  schema: z.ZodType<T>,
  init: { method?: "GET" | "POST" | "PATCH" | "DELETE"; body?: unknown } = {},
): Promise<Result<T, ExampleError>> {
  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      method: init.method ?? "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${connection.value}`,
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) return { ok: false, error: await errorFromResponse(response) };

    const parsed = schema.safeParse(response.status === 204 ? null : await response.json());
    return parsed.success ? { ok: true, value: parsed.data } : { ok: false, error: { code: "UNEXPECTED_RESPONSE" } };
  } catch (error) {
    // AbortSignal.timeout() rejects fetch, and reading the body, with a "TimeoutError".
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return { ok: false, error: { code: timedOut ? "TIMED_OUT" : "NETWORK_ERROR" } };
  }
}

const ContactSchema = z.object({ id: z.string(), email: z.string(), lists: z.array(z.string()) });
export type Contact = z.infer<typeof ContactSchema>;

export const getContact = (connection: Connection, contactId: string) =>
  request(connection, `/contacts/${encodeURIComponent(contactId)}`, ContactSchema);
```

## A server function

```ts
// src/app/extensions/show-contact/get-contact.server.ts
import { getWorkspaceConnection } from "attio/server";

import { type Contact, getContact } from "../../../example/client";
import type { ExampleError, Result } from "../../../example/errors";

export default async function getContactForRecord(
  contactId: string,
): Promise<Result<Contact, ExampleError | { code: "INVALID_INPUT" }>> {
  // Outside any `try`: if nothing is connected, this throws and Attio asks the member to connect.
  const connection = getWorkspaceConnection();
  // Validate inputs at the server boundary.
  if (typeof contactId !== "string" || contactId.trim() === "") {
    return { ok: false, error: { code: "INVALID_INPUT" } };
  }
  return getContact(connection, contactId);
}
```

The getter's throw becomes a rejection of this function's promise. So the client code that calls it doesn't use `try` or `.catch()` either: it branches on `result.ok` and shows the message for `result.error`.

Some apps give client functions a last parameter `connection: Connection = getWorkspaceConnection()` instead. The default runs before any `try` in the function, so it's safe too. Follow that pattern if the app already uses it.
