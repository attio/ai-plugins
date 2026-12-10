---
name: add-app-logging
description: Writes and tidies log lines in Attio apps built with the App SDK, with fixed messages, run ids and no personal data or tokens. Use when adding or changing a console.log, console.error or logger call, or when asked to clean up, check or improve an app's logs.
user-invocable: false
---

# Add logging to an Attio app

Server logs are the only record of what an app did in a customer's workspace. Attio's app review rejects apps that log personal data (`/share/code-review`). Error text that users see is in the `build-app` skill.

## Where logs go

Docs: `/sdk/guides/debugging-your-app`.

- **Client code** logs to the browser console of the person using Attio. Users can read it and you can't, so keep client logging minimal.
- **Server code** logs to the app's **Logs** tab in the developer console, one workspace at a time, searchable by keyword over up to 7 days. The development version also streams to `npx attio logs`.

The server runtime's `console` isn't Node's:

- Only `log`, `info`, `warn` and `error` exist, shown as `INFO`, `INFO`, `WARNING` and `ERROR`. `console.debug`, `console.trace` and `console.table` aren't defined, so calling one throws.
- Arguments are joined with spaces. Objects print as compact JSON, without fields set to `undefined`. An `Error` on its own prints its message and stack, and inside an object prints `{}`.
- `warn` and `error` append a stack trace. Each log message (including any stack trace) is truncated at 2,048 characters.

## 1. Never log personal data or secrets

Log `hasEmail: Boolean(email)` or `peopleCount: people.length`, not the values. Never log:

- emails, names, phone numbers, addresses, profile URLs, or an email's domain
- message, note and email text, form values and free-text fields
- request and response bodies, from vendors or from Attio
- a vendor's error message, which often echoes the input ("jane@example.com is not a valid lead"). Log its error code or the HTTP status
- an `Error`'s message, for the same reason. For a caught `unknown`, log its `name`
- tokens, API keys, `Authorization` headers, connection values and signing secrets
- `finishCallbackUrl`, `triggerCallbackUrl` or any webhook URL containing a secret
- raw vendor URLs: paths and query strings often carry emails or API keys, so redact them first
- a schema library's error message or issue objects, which can quote the rejected value. Log each issue's path and code

Turn off a vendor SDK's own request and body logging. It writes to the same console.

## 2. A fixed message and a context object

```ts
console.error("Failed to add person to campaign", { uniqueExecutionId, campaignId, code: result.error.code });
```

- **Keep log messages static.** Static strings are easy to search and aggregate, and keep dynamic values out of log text.
- **Context values are strings, numbers and booleans.** Nested objects invite whole records.
- If the app has a logger, use it and keep its format. Otherwise `console` is enough.

## 3. Make one run searchable

Logs from all runs in a workspace are interleaved. Put the run's id on every line:

- `uniqueExecutionId` in a step's `execute` and `finish`
- `uniqueActivationId` in a trigger's `activate`, `trigger` and `deactivate`
- the vendor's event or delivery id in a webhook handler
- the Attio record ids and vendor ids involved

## 4. What to log

- **Each decision not to act,** with the reason: a `trigger` that returns `no-op`, a webhook delivery ignored or seen before. That line answers "why didn't my workflow run?".
- **What was created or removed outside Attio,** with the vendor's id: a webhook registered in `activate` or `connection-added`, a record created by a step.
- **A failure, once, where it's handled:** the step, webhook handler or server function that turns it into an outcome, a response or a toast. Lower layers return the error and stay quiet. One failure logged in three layers reads like three failures.
- **A fallback or a retry,** at `warn`: the app fell back to partial results or retried.
- For a batch, log one summary with counts and failed ids rather than one line per item.

Use `error` for a failure a person will notice or a bug in the app, `warn` for a retry or a fallback, and `log` for the rest.

## Tidying or reviewing an app's logs

1. Search `src/` for `console.` and calls to the app's logger.
2. Check each line against the rules above, and for `console.debug`, `trace` or `table` on the server.
3. Remove repeat logs of one failure. Check vendor SDK options for their own logging.
4. Report each line you changed or removed and why. Name any personal data or secrets the old lines logged, because logs already written may still hold them.
