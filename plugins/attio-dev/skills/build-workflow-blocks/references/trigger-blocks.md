# Trigger blocks

Read this file before you write or change `activate.ts`, `trigger.ts` or `deactivate.ts`, and when the vendor allows only one webhook URL per account.

Docs: `/sdk/workflows/block-lifecycle`, `/sdk/workflows/define-workflow-block-activate`, `/sdk/workflows/define-workflow-block-on-trigger-callback`, `/sdk/workflows/define-workflow-block-deactivate`, `/sdk/guides/cleaning-up-on-uninstall`, `/sdk/server/kv-store`.

## Lifecycle

- `activate` and `deactivate` run once per workflow version. When a member edits a live workflow and turns it on again, Attio deactivates the old version and activates the new one. Each activation has its own `triggerCallbackUrl` and `uniqueActivationId`, and events can still reach the old URL for a short time.
- `uniqueActivationId` is the same in `activate`, every `trigger` call and `deactivate`, and across retries of `activate`.
- Trigger config never contains variables. It's fixed for the life of the activation.
- On uninstall, Attio pauses every workflow using the app (which runs `deactivate`) and waits up to 10 minutes before removing connections, so `deactivate` can still use the connection.
- `connection-removed` also runs when a user reconnects. Remove a per-activation webhook in `deactivate`, never in `connection-removed`, or live workflows stop triggering.

## `activate`

- **Register `metadata.triggerCallbackUrl` with the vendor,** then store what `deactivate` needs, such as the vendor's subscription id and any signing secret, in `kv` under a key that includes `metadata.uniqueActivationId`.
- **Make it idempotent.** If an entry for this `uniqueActivationId` exists, return `{type: "complete"}` without registering again.
- **Roll back on partial failure.** If saving to `kv` fails after the vendor call succeeded, delete the vendor subscription before you return the error, because `deactivate` won't run.
- **An error is shown to the member when they turn the workflow on,** so check config the vendor depends on, such as a selected form that may have been deleted, and say what to fix.

## `trigger`

- **The URL accepts only `POST`,** and Attio responds to the vendor itself: `200` with an empty body after an outcome or `no-op`, or an error status if the handler throws (which most vendors retry). A vendor that verifies the URL with a `GET`, or needs a challenge or a particular body echoed back, must post to a `.webhook.ts` handler instead (last section).
- **It can't return an error.** The only returns are an outcome and `{type: "no-op"}`. Log why and return `no-op` when the request fails verification, the body is malformed, or the event doesn't match the config.
- **Verify the request first,** as the vendor documents, over the raw body (`handle-webhooks-and-events` skill). If the vendor offers no way to verify, say so in your report.
- **Deduplicate** on the vendor's event or delivery id, stored in `kv` with a TTL that covers the vendor's retry window, under a key that includes `uniqueActivationId`. Mark the event as processed only after you've built the outcome.
- **One request starts at most one run.** If a delivery holds several matching events, decide which one starts the run and log the rest.
- **No side effects.** It decides whether to start a run, and with what `data`. Work belongs in step blocks.
- **Attio doesn't check the returned `id` against the configurator.** A typo starts a run that no branch follows.

## `deactivate`

- Read the `kv` entry for `uniqueActivationId`, delete the vendor subscription, then delete the entry.
- If there's no entry, or the vendor says the subscription is already gone, return `{type: "complete"}`. Attio can call `deactivate` more than once.
- **A returned error is never retried; a thrown error is retried up to 5 times in total with no delay.** Throw for transient failures a quick retry can fix (such as a network error or `503`), and return an error for permanent ones. Either way, the workflow stays paused and uninstall continues, so log the vendor's subscription id in case it needs to be removed manually.

## One vendor URL shared by many activations

If the vendor allows one webhook URL per account or bot, `activate` must not call the vendor's "set webhook" endpoint, because each activation would replace the last. Instead:

- Register one `.webhook.ts` handler with the vendor, once per connection.
- `activate` adds `uniqueActivationId` and `triggerCallbackUrl` to a registry in `kv`. `deactivate` removes its entry.
- The webhook handler verifies each delivery once, then forwards it to every registered `triggerCallbackUrl`. Each `trigger` still deduplicates.

The `handle-webhooks-and-events` skill has the full pattern.
