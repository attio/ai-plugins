# What Attio apps can do

Read this file to answer "can Attio do X?", to map a requirement to a surface, and before you tell a user something is or isn't possible. If the installed types or the live docs say otherwise, they win.

Docs: `/sdk/overview`, `/sdk/extensions/overview`, `/sdk/pages/overview`, `/sdk/workflow-blocks/overview`, `/sdk/workflows/block-lifecycle`, `/sdk/server/kv-store`, `/sdk/server/available-globals`, `/sdk/guides/using-charts`, `/sdk/guides/cleaning-up-on-uninstall`, `/rest-api/guides/webhooks`. Each path below is a page at `https://docs.attio.com/<path>.md`.

Each bullet below maps what the user wants to the capability to use and its docs page.

## Contents

- [UI surfaces](#ui-surfaces)
- [Workflows](#workflows)
- [Server and data](#server-and-data)
- [Connections](#connections)
- [Reacting to changes in Attio](#reacting-to-changes-in-attio)
- [App SDK, REST API or MCP](#app-sdk-rest-api-or-mcp)
- [Limits and workarounds](#limits-and-workarounds)

## UI surfaces

- **A button on a record page and in CMD+K:** Record action (`/sdk/extensions/record-action`)
- **A small value at a glance on a record page:** Record widget. Text only: a title, two lines of text and a badge. Admins add it manually through "Configure page" (`/sdk/extensions/record-widget`)
- **Tables, charts, cards or buttons about one record:** Record tab. Appears on every record for its target objects once installed (`/sdk/extensions/record-tab`)
- **An action on the rows a member selects in a list:** Bulk record action, which receives record ids in batches of up to 250 (`/sdk/extensions/bulk-record-action`)
- **An action on an object as a whole (import, sync, open):** Object action, in the actions menu of the object's record list and in CMD+K (`/sdk/extensions/object-action`)
- **Act on text selected in a call recording's transcript, insight or summary:** Call recording text actions, with a separate extension type for each (`/sdk/extensions/call-recording-transcript-text-action` and its siblings)
- **A dashboard, or anything not tied to a single record:** App page, with its own URL, listed under Apps in the sidebar (`/sdk/pages/overview`)
- **Charts:** `Chart.*` on a page, a tab or a dialog. Read-only (`/sdk/guides/using-charts`)
- **A modal, a form, a toast, a confirmation, a link to a record or page:** `showDialog`, `useForm`, `showToast`, `alert`, `confirm`, `navigate` (`/sdk/dialogs/show-dialog` and its siblings)
- **Admins set options for the whole workspace:** Workspace settings: string, number and boolean values, and a settings page. Admins can edit them; all members can view them (`/sdk/settings/overview`)

Notes:

- Record actions, widgets and tabs target standard (`companies`, `people`, `deals`, `users`, `workspaces`) or custom objects by slug. Actions and widgets can also accept a record predicate to control which records they appear on.
- "A button on the companies list" is an object action (the whole list) or a bulk record action (selected rows).

## Workflows

Apps can add trigger and step blocks to Attio Workflows alongside Attio's built-in blocks.

- **Start a workflow when something happens in the vendor:** Trigger block: `activate` registers the vendor's webhook, `trigger` decides whether a delivery starts a run, and `deactivate` removes the webhook (`/guides/building-workflow-blocks`)
- **Do something in the vendor as a step:** Step block: `execute` returns an outcome with typed data for later steps (`/sdk/workflows/define-workflow-block-execute`)
- **Wait for slow vendor work, an approval or a callback:** Deferred step: `execute` gives the vendor `finishCallbackUrl` and returns `defer`. No time limit while waiting (`/sdk/workflows/block-lifecycle`)
- **Let the workflow's author branch on a known failure:** An error outcome (`ErrorOutcome`), such as "not found" (`/sdk/workflows/error-handling`)
- **Options per workflow, including searchable vendor dropdowns and inputs that pick Attio records, lists, attributes or members:** The block's config schema and configurator, with an options provider (`/sdk/workflows/config-schema`, `/sdk/workflows/configurator`)
- **Run as each member's own vendor account:** `requireUserConnection` on the block (`/guides/building-workflow-blocks`)
- **Do something with every call recording:** A workflow using Attio's Call recording created trigger followed by the app's step block (`/sdk/workflow-blocks/overview`)

## Server and data

- **Call the vendor from the UI:** A server function (`*.server.ts`). JSON input and output, 30-second timeout (`/sdk/server/server-functions`)
- **Receive calls from the vendor:** A webhook handler (`*.webhook.ts`), created at runtime, which returns its URL (`/sdk/server/webhooks/webhook-handlers`)
- **Set up on connect, clean up on disconnect:** `connection-added` and `connection-removed` events (`/sdk/server/events/events`)
- **Store small state (dedupe keys, ids, cursors):** `kv`, with an optional TTL (`/sdk/server/kv-store`)
- **Verify signatures:** `crypto.subtle` and `timingSafeEqual` (`/sdk/server/available-globals`)
- **Read Attio records in the UI:** GraphQL (`/sdk/guides/querying-attio-data`)
- **Write Attio data, or read it on the server:** The REST API using `ATTIO_API_TOKEN` (authenticating as the app with the scopes configured in the developer console) (`/sdk/server/attio-api-token`)
- **Push calls from a calling tool into Attio:** The REST API: call recordings, meetings or phone call activity records (`/rest-api/endpoint-reference/call-recordings/create-call-recording`, `/docs/activities`)

## Connections

A connection holds a credential for the vendor: OAuth 2.0 (authorization code flow) or one secret string. Connections, scopes and production environment variables are set in the developer console (`https://build.attio.com`), not in code (`/sdk/guides/authenticating-to-external-services`).

- **User connection:** Each member connects their own account, and actions run as that member. Use this when the vendor gives each user separate access.
- **Workspace connection:** One connection for the whole workspace, added by an admin. Use this when access is shared at the account level.
- **App-level secret:** A secret shared across every workspace goes in an environment variable, never in workspace settings.
- **Vendor's product signing in to Attio:** A REST API app with OAuth, not the App SDK (`/rest-api/tutorials/connect-an-app-through-oauth`).

## Reacting to changes in Attio

- **Let each workspace choose when the app runs:** A step block. Members add it to a workflow after any of Attio's built-in triggers (such as Record created, Record updated, Attribute value changed, Record added to list or Call recording created) and set their own conditions (`/sdk/workflow-blocks/overview`).
- **Run on every change without workflow setup:** Attio webhooks. In `connection-added`, use the REST API to create an Attio webhook pointing to an app webhook handler and store its signing secret; delete the webhook in `connection-removed`. The app needs the webhook scope, and the handler must verify `Attio-Signature`, deduplicate deliveries using `Idempotency-Key`, respond within Attio's 5-second timeout and ignore the app's own writes to avoid loops (`/rest-api/guides/webhooks`, `/sdk/server/attio-api-token`, `/sdk/server/webhooks/webhook-handlers`).

## App SDK, REST API or MCP

- **UI, actions or workflow blocks inside Attio:** App SDK (`/sdk/overview`)
- **Reading and writing Attio data from an external service, or syncing a warehouse:** REST API, with OAuth or an API key for one workspace. No 30-second limit (`/rest-api/overview`)
- **Notifying an external service about Attio changes:** REST API webhooks (`/rest-api/guides/webhooks`)
- **An AI assistant or agent working with Attio data:** Attio's MCP server (`/mcp/overview`)
- **Read-only SQL over workspace data:** SQL (`/sql/overview`)

Vendors often need both: an SDK app for what happens inside Attio, and the REST API for what happens inside their product. One app in the developer console holds both the OAuth settings and the SDK code.

## Limits and workarounds

Each bullet lists a limit followed by its workaround.

- **Server code stops after 30 seconds:** A deferred step when the vendor can call back, smaller batches, or work that resumes from a cursor in `kv`
- **Widgets show text only:** A record tab
- **GraphQL works on the client only:** The REST API on the server
- **Client code has no HTML, CSS, DOM or `fetch`:** `attio/client` components, and a server function for every network call
- **No clipboard access:** Show the text in a dialog
- **Server code isn't Node.js: no `fs`, `http` or other built-ins:** Packages that use only web globals, or plain `fetch` when the vendor's SDK needs Node.js
- **`kv` has no compare-and-swap and can't list keys:** Build keys from known ids, or store a list under one key (accepting that concurrent writes can race)
- **No install or uninstall event:** `connection-added`, `connection-removed`, and trigger `activate` and `deactivate` (`/sdk/guides/cleaning-up-on-uninstall`)
- **Workspace settings hold strings, numbers and booleans only:** A list stored as a string the app parses, or per-workflow choices in a block's config
- **Thousands of sortable rows require `experimental_useDataTable` (experimental):** Use `Table` for small fixed tables in App Store apps
- **Unpublished apps can be installed in at most 25 workspaces:** Publish to the App Store
