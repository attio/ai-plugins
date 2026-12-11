# Rules

Read this file before you review. Each rule has an id, a severity, what breaks and any exceptions. Check "All code" in every review, plus the section for each area the code touches. Cite the id in each finding.

Docs: `/share/code-review`, `/share/publishing-to-the-app-store`. Each SDK surface has a page under `/sdk/`. Add `.md` to read it, such as `https://docs.attio.com/sdk/workflows/configurator.md`.

## All code

Client code is `extension.tsx`, `page.tsx`, `configurator.tsx`, the settings page and everything they import. Server code is `*.server.ts`, `*.webhook.ts`, `*.event.ts`, block handlers and everything they import. Server code runs in Attio's own runtime, not Node.js, for at most 30 seconds per run.

- `secret-in-client` (CRITICAL): a secret is in client code, workspace settings or a committed file, such as a tracked `.env`. A secret shared by every workspace belongs in an environment variable, and a workspace's or member's credential in a connection.
- `published-id-renamed` (CRITICAL): a published id is renamed or removed: an extension or block id, a page folder, a record tab id, a config key, a `stringEnum` value (or a narrowed enum), an outcome id or outcome schema key, or a settings key. Existing installs and saved workflows break. Not a finding when the old id still works, or the old block stays and is marked `deprecated: {replacedBy: "new-id"}`.
- `process-in-client` (HIGH): client code, or a module it imports, reads `process` or `process.env`. It type-checks but throws in Attio.
- `client-not-attio` (HIGH): client code uses HTML tags, CSS, the DOM or `fetch` instead of `attio/client` components. Client code reaches the server only through the default export of a `*.server.ts` file, with JSON-serializable arguments and results.
- `server-node-only` (HIGH): server code or a dependency, such as a vendor SDK, uses Node.js built-ins or globals the runtime lacks (`/sdk/server/available-globals`).
- `shared-file-imports` (HIGH): `block.ts` or the settings `schema.ts` imports `attio/client` or `attio/server`. Both load on the client and the server.
- `deprecated-api` (HIGH): code uses an API or prop marked `@deprecated` in the installed types, or an `experimental_*` API. App Store review rejects both.
- `checks-fail` (HIGH): the app's `build`, `lint`, `format:check`, `typecheck` or tests fail.
- `raw-error-shown` (MEDIUM): members see a status code, raw JSON, a response body, a vendor's message, a stack trace or an internal code. A server function's thrown message counts: an action shows it in a toast. Error text says what happened and what to do.
- `env-unchecked` (MEDIUM): an environment variable is read without handling `undefined`.
- `sdk-outdated` (LOW): the installed `attio` package is older than the `latest` dist-tag on npm.

## UI

Actions, widgets, record tabs, pages, dialogs, forms, the settings page and GraphQL queries.

- `suspend-in-stateful` (HIGH): a suspending hook (`useAsyncCache`, `useQuery`) is in a component that holds state, or above it in the same Suspense boundary, so a reload resets the state. The fix keeps state in a parent with no suspending hooks and wraps each child in `<React.Suspense>`.
- `widget-children` (HIGH): a record widget renders anything but `Widget.TextWidget` with `Widget.Title`, `Widget.Text.Primary`, `Widget.Text.Secondary` and `Widget.Decoration` (which holds only `Badge`). Attio drops the rest.
- `form-unvalidated` (HIGH): a form input isn't validated in its schema (such as `Forms.string().url()` or `.min()`) and again on the server. App Store review requires it.
- `render-throws` (MEDIUM): a component throws on a load failure instead of rendering a `Banner`. A throw closes a dialog without a message, or replaces a tab or page with Attio's generic error.
- `async-cache-live-key` (MEDIUM): a `useAsyncCache` key comes from text the member is still typing. Search-as-you-type belongs in a combobox options provider.
- `empty-state-misplaced` (MEDIUM): an `EmptyState` isn't the only thing its page, tab or dialog returns. Anywhere else it renders nothing.
- `graphql-union-unchecked` (MEDIUM): a custom attribute's value is read without selecting `__typename` and narrowing on it.
- `settings-wrong-form` (MEDIUM): the settings page uses `useForm`, or another surface uses `Settings.useForm`.
- `widget-empty` (LOW): a widget shows nothing when there's no data, instead of saying so, such as "No open deals".
- `module-cache` (LOW): client code caches in a module-level `Map`, which nothing invalidates, instead of `useAsyncCache`.

## Workflow blocks

Everything in `src/app/blocks/`. A step's `execute`, or `finish` for a deferred step, returns an outcome, an error (with `retryable: true` to have Attio run it again, up to 3 attempts in all), `{type: "exit"}` or `{type: "defer"}`. A thrown step fails the run with a generic error and isn't retried. A trigger's `trigger` starts a run or returns `{type: "no-op"}`.

- `trigger-unverified` (CRITICAL): a trigger's `trigger` or a deferred step's `finish` acts on a request without verifying it first, as for `webhook-unverified`.
- `block-layout` (HIGH): a loose file or a folder without `block.ts` in `src/app/blocks/`, or an `id` or `type` in `block.ts` that isn't a string literal. The build fails.
- `outcome-conditional` (HIGH): an `Outcome` or `ErrorOutcome` renders conditionally, behind `watch`, or inside a component that loads data. When it disappears, even briefly, the editor drops its branch and breaks downstream steps.
- `configurator-suspense` (HIGH): a configurator adds its own `<Suspense>` boundary, so the editor reads the block before its data arrives.
- `outcome-undeclared` (HIGH): a handler returns an outcome id the configurator doesn't render, or `data` that doesn't match the outcome's schema. TypeScript doesn't connect the two, so compare them by hand.
- `handler-throws` (HIGH): `execute`, `finish`, `activate` or `trigger` throws for an expected failure instead of returning it. Not a finding: a connection getter's throw left to reach Attio, or `deactivate` throwing for a failure a retry could fix (Attio retries a thrown `deactivate`, up to 5 attempts).
- `retryable-unsafe` (HIGH): a step returns `retryable: true` where running `execute` again from the start could repeat a side effect, such as creating a record twice.
- `execute-waits` (HIGH): `execute` polls, sleeps or loops waiting for a vendor job instead of sending `metadata.finishCallbackUrl` and returning `{type: "defer"}`. A step that times out fails without a retry.
- `activate-not-idempotent` (HIGH): `activate` registers again on a repeat call, or returns an error without undoing what it created. When `activate` fails, `deactivate` never runs.
- `activation-state-unkeyed` (HIGH): trigger state isn't stored under `metadata.uniqueActivationId`, so `deactivate`, which doesn't get the callback URL, can't find it.
- `config-unchecked` (MEDIUM): `execute` trusts optional fields, ranges, formats or values the vendor rejects without checking them. Not a finding for required fields: Attio fails the step before `execute` runs when one resolves to nothing.
- `configurator-side-effect` (MEDIUM): a configurator writes data or calls the vendor other than through server functions.
- `options-load-fails` (MEDIUM): an options provider or configurator load throws or stays loading, instead of showing one toast and falling back to an empty list.
- `get-option-missing` (MEDIUM): a combobox options provider can't resolve a saved value that isn't in the current search results.
- `outcome-id-invalid` (MEDIUM): outcome ids repeat across `Outcome` and `ErrorOutcome`, use the reserved `catchall_error`, or lack a `label` when there's more than one. The editor ignores a duplicate without an error.
- `trigger-no-dedupe` (MEDIUM): a trigger doesn't deduplicate on the vendor's event id, or marks it processed before building the outcome.
- `deactivate-not-idempotent` (MEDIUM): `deactivate` fails when the vendor's subscription is already gone.

## Webhooks and connection events

`*.webhook.ts`, `*.event.ts` and the `kv` store. `connection-added` runs before Attio saves a connection, and a throw stops the save. `connection-removed` runs when a member removes a connection, when they reconnect (before `connection-added` for the new one) and on uninstall. A throw blocks the removal or the reconnect. There's no uninstall event.

- `webhook-unverified` (CRITICAL): a `*.webhook.ts` handler acts on a delivery before verifying it. Verifying reads the body once with `await req.text()`, checks the signature over that string, returns `401` if it fails, and only then parses the same string. App Store review requires it.
- `event-uses-getter` (HIGH): `connection-added` or `connection-removed` calls a connection getter instead of using its `connection` argument. The getters can't see a connection that isn't saved yet.
- `webhook-no-response` (HIGH): a webhook handler path throws or returns no `Response`. Attio then answers the vendor with `500`.
- `webhook-url-parse` (HIGH): a webhook handler calls `new URL(req.url)` without a base. `req.url` is a path, so it throws. The fix is `new URL(req.url, "https://webhook.invalid")`.
- `webhook-work-after-return` (HIGH): a webhook handler leaves work running after it returns, which may be dropped.
- `conn-added-no-rollback` (HIGH): `connection-added` throws after creating a vendor webhook or a webhook handler without deleting it. The connection isn't saved, so nothing cleans it up later.
- `conn-removed-blocks` (HIGH): `connection-removed` throws for a vendor `404`, `401` or `403`, which mean the webhook is gone or the credential is revoked, or deletes the handler or its `kv` entry before a failure a retry could fix (`5xx`, `429`, a network error).
- `cleanup-wrong-place` (HIGH): cleanup runs in the wrong handler, or deletes other connections' or workflows' webhooks. A trigger block's webhook is removed in its `deactivate`, not `connection-removed`, which also runs on reconnect. A connection's webhook is removed in `connection-removed`. `listWebhookHandlers()` returns every member's handlers, so it can't identify one connection's.
- `shared-url-overwritten` (HIGH): `activate` calls a "set webhook" endpoint on a vendor that allows one URL per account, replacing the URL other workflows use. The URL is registered once in `connection-added`, with a `kv` registry of workflows.
- `webhook-status-wrong` (MEDIUM): a webhook returns `5xx` for a delivery that can never succeed, or `2xx` before the work is done.
- `webhook-no-dedupe` (MEDIUM): a webhook handler doesn't deduplicate on the vendor's event id.
- `kv-misuse` (MEDIUM): code relies on listing `kv` keys or on atomic updates, or stores dedupe keys without a TTL.
- `conn-added-throws-optional` (MEDIUM): `connection-added` throws on optional setup the app can work without, so the connection can't be saved.

## Vendor API calls and connections

`fetch`, vendor SDKs, `getUserConnection()` and `getWorkspaceConnection()`.

- `credential-leaked` (CRITICAL): a credential is returned to the client, or put in a thrown message or an error value.
- `conn-getter-in-try` (HIGH): a connection getter, or a call to a function that reads one, sits inside `try`, `.catch()` or a wrapper that turns a rejection into a value, on the server or the client. When nothing is connected the getter throws and Attio prompts the member to connect. Catching it shows a generic error instead. Check the callers, not only the getter's line.
- `unbounded-loop` (HIGH): pagination or fan-out has no time budget well under the 30-second limit. When the budget runs out, the code returns what it has, flagged as incomplete.
- `no-timeout` (MEDIUM): a vendor request has no `signal: AbortSignal.timeout(ms)`, or its timeout leaves the handler no time to return.
- `retry-unbounded` (MEDIUM): retries or waits can run past the handler's time limit. A server function retries once at most, after a `429` or `503` with a short `Retry-After`. A workflow step doesn't wait: it returns `retryable: true`.
- `error-not-data` (MEDIUM): a block handler, webhook or caller has to branch on a failure, such as reconnecting for a `401` or asking an admin for a `403`, but only gets a thrown `Error` or free text to match on. A returned plain object with a `code` works; an `Error` instance reaches the client as `{}`. Not a finding when one fixed message covers every failure.
- `response-unvalidated` (LOW): a vendor response is used unchecked where a wrong shape would crash or write bad data.
- `secret-format` (LOW): a secret connection holding several values, such as `KEY:SECRET`, is parsed in more than one way, or fails without a clear error when it's malformed.

## Logging

`console.*` and the app's logger. Server logs go to the app's Logs tab in the developer console, and client logs to the member's browser console.

- `log-pii` (CRITICAL): a log line holds personal data: emails or their domains, names, phone numbers, addresses, profile URLs, message, note or email text, form values, free text, request or response bodies, or raw vendor URLs whose paths or queries carry any of these. A flag or count, such as `hasEmail: Boolean(email)`, is fine.
- `log-secret` (CRITICAL): a log line holds a token, API key, `Authorization` header, connection value, signing secret, `finishCallbackUrl`, `triggerCallbackUrl`, or a URL carrying a secret.
- `log-error-message` (HIGH): a log line holds a vendor's error message, a caught error's `message`, or a schema library's error message or issues, any of which can quote personal data. The status, the vendor's error code, the error's `name` or each issue's path and code are fine.
- `log-console-debug` (HIGH): server code calls `console.debug`, `console.trace` or `console.table`, which throw in the server runtime.
- `log-level` (LOW): a failure is logged at `log`, or an expected case at `error`. `error` is for a failure a person will notice or a bug, `warn` for a retry or a fallback.
