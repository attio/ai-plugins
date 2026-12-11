# Rule index

Read this file before you review. Each line is a reminder of a platform, App Store review, correctness or security rule, grouped by severity and by the skill that owns it. Load that skill for the full rule, its exceptions and the fix, and cite the id in the finding.

Docs: `/share/code-review`, `/share/publishing-to-the-app-store`.

## Critical

Security, privacy, or breaking existing installs.

`build-app`

- `secret-in-client`: a secret is in client code, workspace settings or a committed file
- `published-id-renamed`: a published id is renamed or removed (extension, block, page folder, record tab, config key, enum value, outcome, setting)

`handle-webhooks-and-events`, `build-workflow-blocks`

- `webhook-unverified`: a `*.webhook.ts` handler acts on a delivery without verifying it over the raw body first
- `trigger-unverified`: a trigger's `trigger` or a deferred step's `finish` acts on a request without verifying it first

`write-api-client`

- `credential-leaked`: a credential is returned to the client, or put in a thrown message or an error value

`add-app-logging`

- `log-pii`: a log line holds personal data: emails, names, phone numbers, free text, form values, request or response bodies
- `log-secret`: a log line contains a token, key, connection value, signing secret, callback URL, or a URL carrying a secret

## High

A bug members will hit, or something the App Store code review rejects.

`build-app`

- `process-in-client`: client code, or a module it imports, reads `process` or `process.env`
- `client-not-attio`: client code uses HTML tags, CSS, the DOM or `fetch` instead of `attio/client` and server functions
- `server-node-only`: server code or a dependency uses Node.js built-ins or globals the runtime lacks
- `shared-file-imports`: `block.ts` or the settings `schema.ts` imports `attio/client` or `attio/server`
- `deprecated-api`: code uses an API marked `@deprecated` in the types, or an `experimental_*` API
- `checks-fail`: the app's `build`, `lint`, `format:check` or tests fail

`design-app-ui`

- `suspend-in-stateful`: a suspending hook sits in a component that holds state, or above it in the same boundary, so a reload resets the state
- `widget-children`: a widget renders anything but `Widget.TextWidget` and its documented children
- `form-unvalidated`: a form input isn't validated in its schema and again on the server

`build-workflow-blocks`

- `outcome-conditional`: an `Outcome` or `ErrorOutcome` renders conditionally, behind `watch`, or inside a component that loads data
- `configurator-suspense`: a configurator adds its own `<Suspense>` boundary
- `outcome-undeclared`: a handler returns an outcome id the configurator doesn't render, or `data` that doesn't match its schema
- `handler-throws`: `execute`, `finish`, `activate` or `trigger` throws for an expected failure instead of returning it
- `retryable-unsafe`: a step returns `retryable: true` where a repeat could do the work twice
- `execute-waits`: `execute` polls, sleeps or loops waiting for a vendor job instead of deferring
- `activate-not-idempotent`: `activate` registers again on a repeat call, or doesn't roll back when it fails partway
- `activation-state-unkeyed`: trigger state isn't stored under `uniqueActivationId`, so `deactivate` can't find it
- `block-layout`: a loose file or a folder without `block.ts` in `src/app/blocks/`, or a non-literal `id` or `type`

`handle-webhooks-and-events`

- `event-uses-getter`: `connection-added` or `connection-removed` calls a connection getter instead of using its `connection` argument
- `webhook-no-response`: a webhook handler path throws or returns no `Response`
- `webhook-url-parse`: a webhook handler calls `new URL(req.url)` without a base
- `webhook-work-after-return`: a webhook handler leaves work running after it returns
- `conn-added-no-rollback`: `connection-added` throws after creating a vendor webhook without deleting it
- `conn-removed-blocks`: `connection-removed` throws for "not found", `401` or `403`, or deletes state before a retryable failure
- `cleanup-wrong-place`: cleanup runs in the wrong handler, or deletes other connections' or workflows' webhooks
- `shared-url-overwritten`: `activate` calls a "set webhook" endpoint on a vendor that allows one URL per account

`write-api-client`

- `conn-getter-in-try`: a connection getter, or a call to a function that reads one, sits inside `try`, `.catch()` or `fromPromise`
- `unbounded-loop`: pagination or fan-out has no time budget under the 30-second limit

`use-attio-fetchable` (only if the app imports `@attio/fetchable`)

- `fetchable-async-callback`: `map` gets an `async` callback, `fromThrowable` wraps an `async` function, or `map` and `bind` get a promise

`add-app-logging`

- `log-error-message`: a log line holds a vendor's error message, a caught error or a Zod error's `message` or issues, any of which can quote personal data
- `log-console-debug`: server code calls `console.debug`, `console.trace` or `console.table`, which throw in the server runtime

## Medium

Wrong in edge cases.

`build-app`

- `raw-error-shown`: members see a status code, raw JSON, a vendor's message, a stack trace or an internal code
- `env-unchecked`: an environment variable is read without handling `undefined`

`design-app-ui`

- `render-throws`: a component throws on a load failure instead of rendering a fallback
- `async-cache-live-key`: a `useAsyncCache` key comes from text the member is still typing
- `empty-state-misplaced`: an `EmptyState` isn't the only thing its page, tab or dialog returns
- `graphql-union-unchecked`: a custom attribute's value is read without narrowing on `__typename`
- `settings-wrong-form`: the settings page uses `useForm`, or another page uses `Settings.useForm`

`build-workflow-blocks`

- `config-unchecked`: `execute` trusts optional fields, ranges, formats or values the vendor rejects without checking them (Attio already fails the step when a required field resolves to nothing)
- `configurator-side-effect`: a configurator writes data or calls the vendor other than through server functions
- `options-load-fails`: an options provider or configurator load throws or stays loading instead of showing a fallback
- `get-option-missing`: a combobox options provider can't resolve a saved value that isn't in the search results
- `outcome-id-invalid`: outcome ids repeat, use `catchall_error`, or lack a `label` when there's more than one
- `trigger-no-dedupe`: a trigger doesn't deduplicate on the vendor's event id, or marks it processed before building the outcome
- `deactivate-not-idempotent`: `deactivate` fails when the subscription is already gone

`handle-webhooks-and-events`

- `webhook-status-wrong`: a webhook returns `5xx` for a delivery that can never succeed, or `2xx` before the work is done
- `webhook-no-dedupe`: a webhook handler doesn't deduplicate on the vendor's event id
- `kv-misuse`: code relies on listing `kv` keys or on atomic updates, or stores dedupe keys without a TTL
- `conn-added-throws-optional`: `connection-added` throws on optional setup the app can work without

`write-api-client`

- `no-timeout`: a vendor request has no timeout
- `retry-unbounded`: retries or waits can run past the handler's time limit
- `error-not-data`: a block handler, webhook or caller has to branch on a failure, but only gets a thrown `Error` or free text to match on

`use-attio-fetchable` (only if the app imports `@attio/fetchable`)

- `fetchable-wrap-result`: `fromPromise` or `fromThrowable` wraps a function that already returns a result

## Low

Nits. They never block.

- `response-unvalidated` (`write-api-client`): a vendor response is used unchecked where a wrong shape would crash or write bad data
- `secret-format` (`write-api-client`): a secret that holds several values is parsed in more than one way, or fails without a clear error when it's malformed
- `log-level` (`add-app-logging`): a failure is logged at `log`, or an expected case at `error`
- `widget-empty` (`design-app-ui`): a widget shows nothing, instead of a clear state, when there's no data
- `module-cache` (`design-app-ui`): client code caches in a module-level `Map` instead of `useAsyncCache`
- `sdk-outdated` (`build-app`): `attio` is older than the latest release
