---
name: build-app
description: Plans, builds, changes and answers questions about Attio apps made with the App SDK (the `attio` npm package). Use first for any Attio app task or question, from scoping an idea and checking what Attio can do to adding actions, widgets, dialogs or server functions, one-line fixes, scaffolding or shipping.
---

# Build an Attio app

Attio apps run in Attio's sandboxed runtimes, so code that type-checks can still fail inside Attio. Use this skill for every Attio app task or question, from scoping a new idea to one-line fixes.

## 1. Plan first (or answer a capability question)

- **A capability question** ("Can apps add a button to the companies list?", "Can an app react when a deal changes stage?"): answer in two or three sentences from [references/capabilities.md](references/capabilities.md). Say yes or no, name the approach or workaround, and include the docs path. Don't interview or write code.
- **A new app or feature:** start in planning mode before writing or scaffolding any code. Read [references/planning.md](references/planning.md) to interview the developer, research the vendor's API and agree on the plan first. If the user explicitly asks to skip planning, or it's a small fix where the surface and approach are already clear, skip straight to building below.

## 2. Read the docs and the types

The docs and the installed types (`node_modules/attio/dist/types/`) are the source of truth for signatures, props, file names and limits. Read both before you use an SDK surface the app doesn't already use, rather than relying on memory or these skills alone.

- **Docs:** Use the `attio-docs` MCP server (`https://docs.attio.com/mcp`) if it's connected. Otherwise add `.md` to a page's path, such as `https://docs.attio.com/sdk/workflows/configurator.md`. The index is `https://docs.attio.com/llms.txt`.
- **If the docs, skills and installed types disagree, follow the installed types.**
- **SDK version:** If the installed `attio` package is older than the `latest` dist-tag on npm, suggest the `upgrade-app-sdk-version` skill in your report, but don't upgrade unless asked.

## 3. Load the skill for each part you touch

| The change touches                                                                        | Load                         |
| ----------------------------------------------------------------------------------------- | ---------------------------- |
| Actions, widgets, record tabs, app pages, dialogs, forms, toasts, settings pages, GraphQL | `design-app-ui`              |
| Workflow trigger or step blocks (`src/app/blocks/`)                                       | `build-workflow-blocks`      |
| `*.webhook.ts`, `*.event.ts`, the `kv` store                                              | `handle-webhooks-and-events` |
| Calls to a third-party API, connections                                                   | `write-api-client`           |
| Code that imports `@attio/fetchable`                                                      | `use-attio-fetchable`        |
| Any log line                                                                              | `add-app-logging`            |

Load every skill that applies: a step block that calls a vendor API needs both `build-workflow-blocks` and `write-api-client`.

Read [references/workflow.md](references/workflow.md) to create an app, ship a version or work on an app that has `src/app.ts`. Read [references/testing.md](references/testing.md) before you add or fix tests.

## 4. Rules that always apply

- **Client code renders only `attio/client` components.** Client code is `extension.tsx`, `page.tsx`, `configurator.tsx`, the settings page and everything they import. It has no HTML tags, CSS, DOM access or `fetch`. `process` is undefined in the client runtime even though TypeScript allows it, so reading `process.env` type-checks but throws a `ReferenceError` in Attio. Client code reaches the server only through the default export of a `*.server.ts` file, with JSON-serializable arguments and results.
- **Server code runs in Attio's own runtime, not Node.js.** Server code is `*.server.ts`, `*.webhook.ts`, `*.event.ts`, block handlers and what they import. Each run stops after 30 seconds. A dependency works only if it doesn't use Node.js built-ins (`/sdk/server/available-globals`). `block.ts` and the settings `schema.ts` load on both sides, so they import neither `attio/client` nor `attio/server`.
- **Entry points are found by path under `src/app/`:** `extensions/<id>/extension.tsx` (actions, widgets, record tabs), `pages/<id>/page.tsx`, `settings/page.tsx` and `settings/schema.ts`, `blocks/<id>/block.ts`, `events/<event>.event.ts` and `webhooks/<name>.webhook.ts`. There's no registration file such as `app.ts`.
- **Never rename or remove a published id:** extension and block ids, page folder names, config keys, outcome ids and settings keys. Existing installs and saved workflows that reference them will break. Ids are lowercase kebab-case, at most 64 characters (`/sdk/extensions/overview`).
- **Attio data is GraphQL on the client and REST on the server.** The server has no GraphQL. It calls `https://api.attio.com/v2/...` with `Authorization: Bearer ${ATTIO_API_TOKEN}` (from `attio/server`), which acts as the app with all its scopes.
  - Scopes are set in the developer console, not in code. Each endpoint's page under `/rest-api/endpoint-reference/` lists the scopes it needs, so tell the user which scopes to add.
  - For a write that can run twice, such as in a retried step or a redelivered webhook, use the upsert endpoint (`PUT` with `matching_attribute`) instead of creating a new record. Notes, tasks and meetings can only be created, so check whether an earlier run already created one first.
  - If the app also reacts to changes in Attio (through a webhook subscription or a workflow), make sure its own writes don't trigger a loop: filter the subscription (`/rest-api/guides/webhooks`) and skip writes that wouldn't change anything.
  - Read the docs before you write a call: `/rest-api/attribute-types/attribute-types` for value shapes, which differ between reading and writing, `/rest-api/guides/activities` for logging calls and other events, `/rest-api/guides/linking-referenced-records`, `/rest-api/guides/pagination`, and `/rest-api/guides/rate-limiting`. Each endpoint's page lists its errors.
- **Keep `*.server.ts` exports focused.** Expose only the specific operations the UI needs, and validate their arguments.
- **Keep secrets on the server,** out of settings, client code and committed files. A secret shared across every workspace is an environment variable (`/sdk/server/environment-variables`): `process.env.NAME` is typed as `string | undefined`, loaded from `.env` or `.env.local` under `attio dev` and from the Secrets tab of the developer console in production. A workspace's or member's credential is a connection (`write-api-client`).
- **Write plain-language error messages** that say what happened and what to do, without raw JSON, status codes, response bodies or stack traces (including in thrown messages). React components render a fallback instead of throwing. Read [references/error-messages.md](references/error-messages.md) before you write error text.
- **Avoid any API marked `@deprecated` in the types.** Use an `experimental_` API only when it's clearly the best option, and tell the user first: it can change in any release, and App Store review rejects it (`/share/code-review`).

## 5. Validate and report

Run the app's checks, fix what they report and rerun until they pass. The app template includes `build` (`attio build`: type-checks, verifies entry points and generates GraphQL types), `format:check` and `lint:fix` (which includes Attio's lint rules). Run any others the app has, such as `test`.

Report each check as passed, failed or not run. Only a person can click through Attio, so give the exact steps to test the change. Before reporting a new feature as done, review it with the `review-app` skill.
