# One vendor URL shared by many workflows

Read this file when the vendor allows only one webhook URL per account, bot or app, and more than one workflow needs its events.

Docs: `/sdk/workflows/define-workflow-block-activate`, `/sdk/workflows/define-workflow-block-deactivate`, `/sdk/workflows/define-workflow-block-on-trigger-callback`, `/sdk/server/webhooks/webhook-handlers`, `/sdk/server/kv-store`.

If each `activate` registered its own `metadata.triggerCallbackUrl`, each activation would replace the last, and only the newest workflow would fire. The same applies to a deferred step that registers `finishCallbackUrl` for each run. Instead:

1. **`connection-added` registers one webhook handler with the vendor,** as in [connection-events.md](connection-events.md). It doesn't change when workflows are turned on or off.
2. **`activate` adds itself to a registry in `kv`** instead of calling the vendor: its `uniqueActivationId`, its `triggerCallbackUrl`, and a token from `crypto.randomUUID()`.
3. **`deactivate` removes its entry** by `uniqueActivationId`, and leaves the vendor webhook alone.
4. **The webhook handler verifies each delivery once,** then forwards the raw body to every registered callback URL in parallel, including each entry's token in a header, within the 30-second timeout.
5. **Each `trigger` handler verifies the forwarded token** against the one stored under its `uniqueActivationId` using `timingSafeEqual` ([verifying-deliveries.md](verifying-deliveries.md)), then filters and deduplicates on its own.

For a deferred step, store `finishCallbackUrl` in `kv` under the vendor's job id in `execute`, and have the shared handler look it up and forward to it.

- **Store one key per activation,** such as `acme:activation:<uniqueActivationId>`, plus an index of activation ids, because `kv` can't list keys. An index that two activations update at once can lose one ([deliveries-and-kv.md](deliveries-and-kv.md)).
- **Drop dead entries.** Attio responds with `404` to callback URLs whose workflows are no longer live. Remove an entry after a fixed number of failed forwards in a row, or every later delivery pays for it.
- **Return `5xx` to the vendor only if a forwarded request failed with a retryable error.** Partial redelivery is safe because each trigger deduplicates.
- **Note the design in the app's README,** or someone will "fix" it by calling the vendor from `activate`.
