---
name: build
description: Plans and builds new Attio apps and app features with the App SDK (the `attio` npm package). Use when the user wants to build an app or add a feature to one, such as an action, widget, workflow block or settings page, or asks whether an Attio app can do something. Not for small fixes or edits to existing code.
---

# Build an Attio app or feature

Attio apps run in Attio's sandboxed runtimes, so code that type-checks can still fail inside Attio. Work in two phases: plan, then build.

## Talking to the user

- **Ask every question with the host's question tool,** such as `AskUserQuestion`, whenever it has one. Ask in plain text only when there's no tool, or for a free-text answer such as a company name. Ask at most four questions at a time, each with concrete options and a recommended default.
- **Don't describe the repo back to the user.** Read it to answer your own questions. Mention something you found only when it changes what you'll build.
- **If you were invoked without a request,** first ask whether they know what they'd like to build, with the question tool: "Yes, I have an idea" or "No, I just want to see what I can do with the App SDK". If the app's name says what it's for, such as `docusign`, use it as a hint in either branch, but don't assume the answer. Don't mention the template or what's in the repo.
  - **Yes:** ask them to describe it in plain text, for example: "Tell me as much as you know: what it should do, who'll use it, and any other tools it connects to." Plan from their answer, and ask only about what it leaves out.
  - **No:** ask what they'd like to try with the question tool, offering the main things an app adds to Attio: a custom workflow block, a custom view on a record page (a record tab), an action on a record and in CMD+K, and an app page in the sidebar. Give each a one-line example, based on the tool in the app's name if it names one, such as "A workflow step that sends a contract for signature" for `docusign`. Don't mark one as recommended. When they pick one, ask a second question with three ideas for it, such as three record tabs, and let them type their own. Then build a small working example of the idea they choose, without the full interview. They can change it or add to it afterwards.
- **A capability question** ("Can an app add a button to the companies list?"): answer in two or three sentences from [references/capabilities.md](references/capabilities.md). Say yes or no, name the approach or workaround, and include the docs path. Don't plan or write code.

## 1. Plan

Plan before writing or scaffolding any code. Skip to [Build](#2-build) when the user asks to, or when the feature's surface and approach are already clear.

1. **Read the repo.**
   - No app yet: it's a new app ([references/workflow.md](references/workflow.md)).
   - Only the template's weather-forecast example in `src/`: it's a new app. The example is scaffolding to replace, so don't describe it. If it also has `src/app.ts`, it came from an older template, so suggest scaffolding again with the current one ([references/workflow.md](references/workflow.md)).
   - Anything else: the request is a feature for this app. Fit it to the app's existing patterns. If the app has `src/app.ts`, build in that layout ([references/workflow.md](references/workflow.md)).
2. **Understand what the user needs.** Read [references/planning.md](references/planning.md) and interview the user.
3. **Check it against what Attio can do** ([references/capabilities.md](references/capabilities.md)). If a requirement isn't possible, say so as soon as you know, with the closest alternative. If the app can't do what the user needs, say that instead of planning it.
4. **For a private app, check the workspace's data model.** Find the objects, lists and attributes the app reads or writes, including custom ones, and the Attio scopes it needs for them. If an Attio MCP server or connector is available, ask the user before you read any workspace data with it, and confirm it's connected to the workspace the app is for. Otherwise, or if they say no, ask the user. Skip this for an App Store app: it installs in many workspaces, so it can't rely on any one workspace's custom objects.
5. **Propose the design** ([references/planning.md](references/planning.md)) and wait for the user to agree.

## 2. Build

1. **Set up.** For a new app, follow [references/workflow.md](references/workflow.md). Delete the template's example unless the plan uses it.
2. **Read the docs and the types** before you use an SDK surface the app doesn't already use. They're the source of truth for signatures, props, file names and limits.
   - **Docs:** use the `attio-docs` MCP server (`https://docs.attio.com/mcp`) if it's connected. Otherwise add `.md` to a page's path, such as `https://docs.attio.com/sdk/workflows/configurator.md`. The index is `https://docs.attio.com/llms.txt`.
   - **If the docs, skills and installed types (`node_modules/attio/dist/types/`) disagree, follow the types.**
   - **SDK version:** if the installed `attio` package is older than the `latest` dist-tag on npm, suggest the `upgrade-app-sdk-version` skill in your report, but don't upgrade unless asked.
3. **Load the skill for each part you touch.** Load every one that applies: a step block that calls a vendor API needs both `build-workflow-blocks` and `write-api-client`.

   | The change touches                                                                        | Load                         |
   | ----------------------------------------------------------------------------------------- | ---------------------------- |
   | Actions, widgets, record tabs, app pages, dialogs, forms, toasts, settings pages, GraphQL | `design-app-ui`              |
   | Workflow trigger or step blocks (`src/app/blocks/`)                                       | `build-workflow-blocks`      |
   | `*.webhook.ts`, `*.event.ts`, the `kv` store                                              | `handle-webhooks-and-events` |
   | Calls to a third-party API, connections                                                   | `write-api-client`           |
   | Code that imports `@attio/fetchable`                                                      | `use-attio-fetchable`        |
   | Any log line                                                                              | `add-app-logging`            |

4. **Build in the agreed order,** smallest useful piece first, following the [rules below](#rules-that-always-apply). Read [references/testing.md](references/testing.md) before you add or fix tests.
5. **Validate.** Run the app's checks, fix what they report and rerun until they pass. The template includes `build` (`attio build`: type-checks, verifies entry points and generates GraphQL types), `format:check` and `lint:fix` (which includes Attio's lint rules). Run any others the app has, such as `test`.
6. **Review and report.** Before reporting a new feature as done, review it with the `review-app` skill. Report each check as passed, failed or not run. Only a person can click through Attio, so give the exact steps to test the change. Ship a version only when the user asks ([references/workflow.md](references/workflow.md)).

## Rules that always apply

The template's `AGENTS.md` covers the runtimes in more detail. Older apps don't have one.

- **Client code renders only `attio/client` components.** Client code is `extension.tsx`, `page.tsx`, `configurator.tsx`, the settings page and everything they import. It has no HTML tags, CSS, DOM access, `fetch` or `process`: reading `process.env` type-checks but throws in Attio. It reaches the server only through the default export of a `*.server.ts` file, with JSON-serializable arguments and results.
- **Server code runs in Attio's own runtime, not Node.js,** for at most 30 seconds per run. Server code is `*.server.ts`, `*.webhook.ts`, `*.event.ts`, block handlers and what they import. A dependency works only if it doesn't need Node.js built-ins (`/sdk/server/available-globals`). `block.ts` and the settings `schema.ts` load on both sides, so they import neither `attio/client` nor `attio/server`.
- **Entry points are found by path under `src/app/`:** `extensions/<id>/extension.tsx`, `pages/<id>/page.tsx`, `settings/page.tsx` and `settings/schema.ts`, `blocks/<id>/block.ts`, `events/<event>.event.ts` and `webhooks/<name>.webhook.ts`.
- **Never rename or remove a published id:** extension and block ids, page folder names, config keys, outcome ids and settings keys. Existing installs and saved workflows that reference them will break. Ids are lowercase kebab-case, at most 64 characters (`/sdk/extensions/overview`).
- **Attio data is GraphQL on the client and REST on the server.** The server has no GraphQL. Read [references/attio-rest-api.md](references/attio-rest-api.md) before server code calls Attio.
- **Keep `*.server.ts` exports focused.** Expose only the specific operations the UI needs, and validate their arguments.
- **Keep secrets on the server,** out of settings, client code and committed files. A secret shared across every workspace is an environment variable (`/sdk/server/environment-variables`), set in the Secrets tab of the developer console for production. A workspace's or member's credential is a connection (`write-api-client`).
- **Write plain-language error messages** that say what happened and what to do, without raw JSON, status codes, response bodies or stack traces (including in thrown messages). React components render a fallback instead of throwing. Read [references/error-messages.md](references/error-messages.md) before you write error text.
- **Avoid any API marked `@deprecated` in the types.** Use an `experimental_` API only when it's clearly the best option, and tell the user first: it can change in any release, and App Store review rejects it (`/share/code-review`).
