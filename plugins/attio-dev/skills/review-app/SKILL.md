---
name: review-app
description: Reviews Attio app code built with the App SDK, from a diff or pull request to a whole app before App Store submission, and reports findings with file:line, severity and fix, plus a verdict. Use when asked to review an Attio app, PR or change, or whether it's ready to merge, release or submit.
---

# Review an Attio app

A review changes no code unless the user asks. The rules live in the other `attio-dev` skills. [references/rules.md](references/rules.md) lists the ones a review checks, each with an id and a severity.

## Scope

- **A diff or pull request:** review the changed lines and the code they affect elsewhere, such as a renamed id a configurator still uses, or a helper that client code now imports. Report problems in untouched code under "Outside this change" (CRITICAL and HIGH only).
- **A whole app,** or "is it ready for the App Store?": everything under `src/`, plus `package.json`. Read [references/app-store.md](references/app-store.md) first.

## Load the skill that owns each area

Read [references/rules.md](references/rules.md), then load the skill for each area the code touches. Check the code against that skill, not the index line: the skill has the exceptions and the fix.

| The code has                                                                               | Load                         |
| ------------------------------------------------------------------------------------------ | ---------------------------- |
| Anything: runtimes, entry points, published ids, secrets, error text, deprecated APIs      | `build-app`                  |
| `extension.tsx`, `page.tsx`, dialogs, forms, widgets, record tabs, settings pages, GraphQL | `design-app-ui`              |
| Files in `src/app/blocks/`                                                                 | `build-workflow-blocks`      |
| `*.webhook.ts`, `*.event.ts`, `kv`, signature checks                                       | `handle-webhooks-and-events` |
| `fetch`, a vendor SDK, `getUserConnection()` or `getWorkspaceConnection()`                 | `write-api-client`           |
| Imports from `@attio/fetchable`                                                            | `use-attio-fetchable`        |
| `console.*` or logger calls                                                                | `add-app-logging`            |

Where the installed types (`node_modules/attio/dist/types/`) differ from the skills, the types win. Say so in the report.

## What counts as a finding

- A broken platform rule (SDK, runtime, published ids), something Attio's App Store code review rejects (`/share/code-review`), or a real bug or security problem. If no rule in the index covers it, use the id `unlisted` with a severity matching its impact.
- Style isn't a finding, even where a skill suggests a pattern: naming, file layout, the choice of library or logger, how errors are modelled, comments, tests. If the app has its own convention and the change breaks it, that's LOW at most.
- A surface that looks like the wrong choice, or an assumption you can't check (how the vendor paginates, what its `404` means), is a question, not a finding.
- A clean area gets no findings.

## Verify before you report

- **Client or server depends on who imports a module,** not where it lives. Follow imports out from `extension.tsx`, `page.tsx`, `configurator.tsx` and the settings page.
- **A rule can hold at its line and break one layer up:** a getter outside `try` in the client, but the caller wraps the call in `try`. An `Outcome` rendered inside a component that loads data first. A handler that returns an outcome id the configurator never declares.
- **Check each finding:** read the line again, check the owning skill's exceptions, and look in callers and wrappers for a guard that already handles, redacts or validates. Check an SDK claim against the docs (`https://docs.attio.com/<path>.md`, or the `attio-docs` MCP server) or the installed types. Drop anything you can't confirm, or raise it as a question.
- **A published id:** compare with the base branch or the last released version.
- **One root cause is one finding,** listing every place it shows up. Cite only the lines that break the rule.
- Skip generated files (`*.graphql.d.ts`, `.attio/`).

## Severity and verdict

| Severity | Meaning                                           |
| -------- | ------------------------------------------------- |
| CRITICAL | Security, privacy, or breaking existing installs  |
| HIGH     | A bug members will hit, or an App Store rejection |
| MEDIUM   | Wrong in edge cases                               |
| LOW      | A nit                                             |

Use the severity from the index; only change it if you explain why in the finding.

- **A diff:** "Ready to merge" (no findings), "Ready to merge with nits" (MEDIUM and LOW only), or "Blocking issues found" (any CRITICAL or HIGH).
- **A whole app:** "Ready to submit", or "Not ready" (any CRITICAL or HIGH, or a failing check).

## Report

One line on what you reviewed (the pull request, branch, or app and its `attio` version). Then the findings, most severe first:

```
1. CRITICAL `log-pii` src/app/blocks/add-contact/execute.ts:42
   `console.log("Adding contact", {email: config.email})`
   Why: every run writes a person's email address to the app's logs. Attio's code review rejects apps that log PII.
   Fix: log the record id instead.
```

Then, as needed:

- **Questions:** each with what the answer changes.
- **Checks** (whole app): each script as pass, fail or not run.
- **Outside this change** (diff).
- **Verdict:** on its own line.

For a clean diff, say "No notable issues", what you checked, and the verdict.

Post comments on a pull request only when asked. To fix a finding, load the owning skill. For the App Store listing, use the `review-app-listing` skill.
