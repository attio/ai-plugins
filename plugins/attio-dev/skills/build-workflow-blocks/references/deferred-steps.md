# Deferred steps

Read this file when a step waits for something outside the run: a person's approval, a slow vendor job, or a vendor webhook.

Docs: `/sdk/workflows/block-lifecycle`, `/sdk/workflows/define-workflow-block-execute`, `/sdk/workflows/define-workflow-block-resume-callback`, `/sdk/workflows/error-handling`.

## `execute`

- **Register `metadata.finishCallbackUrl` before you return `defer`.** If registering fails, return an error. A step that defers without a registered URL waits forever.
- **The URL belongs to one attempt of one execution.** A retried attempt gets a new one, so don't store it for another run or block.
- **Attio never times out a deferred step.** Ask the vendor to call back for every final state, including expired, cancelled and failed, and map each to an outcome or an error.
- **A callback can arrive too early.** Until `execute` returns `defer`, Attio responds to the callback URL with `404` and `finish` doesn't run. If the vendor can call back within moments, make sure it retries failed deliveries.
- **The URL accepts only `POST`.**
- **Say why the step is waiting** with `reason: "action-needed"` (a person) or `reason: "waiting"`. The run view shows it instead of "Running".

## `finish`

- `finish` receives the raw `Request`, along with the same `config` and `metadata` from the `execute` attempt that deferred, so `metadata.uniqueExecutionId` finds state stored in `execute`.
- **Verify the request** as the vendor documents (`handle-webhooks-and-events` skill).
- For a request that isn't from this job, or isn't a final state, return `{type: "no-op"}` and log why. Anything else resumes the run: an outcome, an error (classified or not) or `exit`.
- Once the step resumes or the run ends, Attio responds to any further requests to that URL with `404`.

## When the vendor caps webhooks

If the vendor limits how many webhook URLs an account can register (or allows only one per account), don't register `finishCallbackUrl` itself:

- In `execute`, store `finishCallbackUrl` in `kv` under the vendor's job id. Delete the entry in `finish` when the step resumes.
- Register one `.webhook.ts` handler with the vendor. It verifies each delivery, looks up the job id, and forwards the body to the stored URL.

The `handle-webhooks-and-events` skill covers the webhook handler, forwarding and `kv`.
