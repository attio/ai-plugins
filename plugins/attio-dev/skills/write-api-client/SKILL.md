---
name: write-api-client
description: Writes the server code in an Attio app that calls a third-party service's API. Covers OAuth and API-key connections per member or workspace, vendor errors, pagination and retries. Use when an Attio app shows or sends another service's data, or code calls `fetch`, a vendor SDK, `getUserConnection()` or `getWorkspaceConnection()`.
user-invocable: false
---

# Write a third-party API client

The `build-app` skill covers the runtimes, environment variables and the error text users see.

## 1. Read first

- **The vendor's API reference** for every endpoint you call: auth, shapes, error format, pagination and rate limits.
- **The app's existing client and result type.** Extend them. If the app uses `@attio/fetchable`, load the `use-attio-fetchable` skill. If the app has neither, a plain `{ok: true; value} | {ok: false; error}` union is enough.
- **Docs:** `/sdk/guides/making-http-requests`, `/sdk/guides/authenticating-to-external-services`, `/sdk/server/connections/connections`, `/sdk/server/server-functions`, `/sdk/server/available-globals`.

## 2. Where vendor calls live

- **Keep each vendor's `fetch` calls in one server-side place** that holds the base URL, the auth header, the timeout and the error mapping. Follow the app's layout if it has one.
- **Keep `*.server.ts` exports focused on UI operations.** Export narrow functions such as `getWidget(id)` and validate their arguments.
- **Validate every response** with a schema (the app template ships `zod`). A body that doesn't match is a bug in the app, so map it to its own error code rather than passing unchecked data through.

## 3. Connections

Attio stores the credential, runs the OAuth 2.0 flow and refreshes the token. Code only reads `connection.value`.

- **Connections are configured in the developer console,** in the app's Connections tab, not in code: user or workspace, secret or OAuth 2.0, the OAuth client and scopes. Tell the user exactly what to set there. An OAuth connection needs `https://app.attio.com/apps/<app-slug>/oauth2/response` registered as a redirect URL with the vendor.
- **User or workspace.** `getUserConnection()` returns the connection of the member who triggered the run, and any member can set one up. Use it when the vendor grants access per person or actions should be attributed to them. `getWorkspaceConnection()` returns the one connection the workspace shares, which only admins can set up. A step block that reads a user connection sets `requireUserConnection` (`build-workflow-blocks`).
- **Call connection getters outside `try` blocks.** When nothing is connected, the getter throws an `AttioError`, and Attio prompts the member to connect. Catching it turns that prompt into a generic error instead. The getters never return `null`.
- **Let that throw propagate straight to Attio across every caller.** Keep connection-reading calls out of `try`, `.catch()` and `fromPromise`, on both the server and client. The simplest pattern is for the handler to call the getter first, then pass the connection to code that can fail.
- **`connection-added` and `connection-removed` use their `connection` argument,** because the getters can't see a connection that isn't saved yet (`handle-webhooks-and-events`). So client functions take the connection as a parameter.
- **Call the getters with no argument.**
- **A secret connection holds one string.** If the vendor needs several values, such as a key and a secret, choose one format (for example `KEY:SECRET`), describe it in the connection's setup text, and return an error the user can act on when it doesn't parse.
- **Keep credentials on the server,** out of client code, logs, thrown messages and return values. If a vendor puts the token in the URL, as in `/bot<token>/`, redact that URL before logging.

## 4. Throw or return

A server function that throws reaches the client as an `Error` with only a message. If an action's `onTrigger` doesn't catch it, Attio shows that message in a toast.

- **A server function may throw when one fixed message covers every failure.** Return failures as data when callers need to tell them apart, such as "reconnect" for a `401` and "ask an admin" for a `403`.
- **Block and webhook handlers never throw for an expected failure.** A thrown step fails the run with a generic error and isn't retried, and a thrown error in a webhook handler responds to the vendor with `500` (`build-workflow-blocks`, `handle-webhooks-and-events`).
- **A returned error is a plain object with a `code`,** such as `{code: "FORBIDDEN"; missingScopes: Array<string>}`. An `Error` instance arrives at the client as `{}`. Carry what a message needs as fields, never the response body.
- **Thrown messages never contain response bodies, URLs or status codes.** They reach the client and the logs, and can hold personal data.

[references/example-client.md](references/example-client.md) has a complete client. Read it before you write a new one.

## 5. Map vendor errors

- **`401` and `403` get different codes.** `401` means the credential is missing, invalid or expired, so reconnecting fixes it. `403` means the account lacks a scope, a permission or a plan, so reconnecting the same account doesn't. Keep what the vendor says is missing.
- **Vendors bend HTTP.** Some send `403` for a rate limit, `200` with an `{error}` body, or `202` for "still processing". Handle these where the response is parsed.
- **Give every request `signal: AbortSignal.timeout(ms)`.** When it fires, `fetch` (or reading the body) rejects with an error whose `name` is `"TimeoutError"`. Give timeouts and network failures their own codes.
- **Log the status and the vendor's error code, not the body** (`add-app-logging`).

## 6. Vendor SDKs

Server code runs in Attio's own runtime, not Node.js. A vendor SDK works only if it doesn't use Node.js built-ins or web globals the runtime lacks (`/sdk/server/available-globals`). Check before you add one. Pass options such as the base URL explicitly, because an SDK that reads optional environment variables makes the runtime warn about unset ones. Turn off the SDK's own request logging.

## 7. Time limits and retries

Server functions, event handlers and webhook handlers stop after 30 seconds.

- **Every request's timeout leaves the handler time to return.**
- **Paginated loops and fan-out get a time budget** well under 30 seconds. Once the budget runs out, return what you have with a flag indicating the list is incomplete, and ask the vendor for the most relevant items first.
- **A server function retries once at most,** after a `429` or `503` with a short `Retry-After`.
- **A workflow step doesn't wait or loop,** because a step that times out fails without a retry. It returns `{type: "error", retryable: true}` and Attio runs it again. A slow vendor job means deferring the step (`build-workflow-blocks`).
- **Work out what a second run does for each call with a side effect.** Attio retries steps, vendors redeliver webhooks, and a request can time out after the vendor did the work. Prefer an upsert, or look for an earlier result before you create.

Read [references/pagination-and-retries.md](references/pagination-and-retries.md) before you write a paginated call, a fan-out, a retry or a call that isn't safe to repeat.
