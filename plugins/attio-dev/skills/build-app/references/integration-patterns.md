# Integration patterns

Read this file when you choose surfaces for a plan. Each pattern is a starting point to adjust to the requirements, not a checklist.

Docs: `/sdk/workflow-blocks/overview`, `/guides/building-workflow-blocks`, `/sdk/extensions/overview`, `/sdk/pages/overview`, `/sdk/guides/receiving-http-requests`, `/rest-api/overview`, `/mcp/overview`.

Workflow blocks do most of the work in most apps. Start with blocks, then add UI wherever a member needs to trigger an action or view data on a record. A typical first version has one or two step blocks for the vendor's main actions, a trigger block for each vendor event people automate on, a record action for the main thing reps do manually, a connection, and settings only if admins need to configure something.

The ids below are examples.

- **Enrichment:** Step blocks such as `enrich-person` and `find-email` that take an email or domain and return fields as outcome data, which the workflow writes with Attio's Update record block. "No match" is an error outcome, so workflows branch on it instead of failing. Use a deferred step if the lookup responds via callback. Usually a workspace secret connection. If lookups consume credits, the App Store listing should explain who pays.
- **Outreach and sequencing:** A record action and a bulk record action such as `add-to-campaign`, with a dialog to pick the campaign. Offer the same action as a step block with an options provider to search campaigns. Trigger blocks for replies, bounces and unsubscribes. Often a user connection, so messages come from the rep's own mailbox.
- **Payments and billing:** Trigger blocks such as `payment-failed` and `subscription-updated`. A lookup step such as `get-customer`. A record tab on companies for invoices or MRR history, and a widget only if you want to surface a single number. A workspace connection, because billing accounts belong to the company. Billing vendors often limit the number of webhook endpoints per account; see the shared handler pattern below.
- **Forms and surveys:** A `form-submitted` trigger block whose configurator picks the form by name, which workspaces pair with Attio's built-in blocks to create or update the person. Verify the signature and deduplicate on the submission id, because vendors retry.
- **Messaging:** A `send-message` step block taking a channel or recipient and a message template with variables. Most "notify the team when X happens in Attio" requests are handled by placing this step after one of Attio's built-in triggers. A workspace connection for a bot, or a user connection if messages must come from the member.
- **Project management:** Step blocks such as `create-issue` and `find-issues`, with options providers for projects and assignees. Trigger blocks for created or closed issues. A record action that creates an issue prefilled from the record. A record tab listing linked issues. Call recording text actions to turn selected text into an issue.
- **Documents and e-signature:** A `send-document` record action on deals, with a dialog to pick the template and recipients. A trigger block (or a webhook handler that updates the deal over the REST API) for signed, viewed and declined events. A record tab showing each document's status.
- **Calling and meeting notes:** A webhook handler that receives "call ended" or "recording ready" events and creates a phone call activity, meeting or call recording over the REST API, linked to the person. Record actions such as `call-now`. Call recording text actions. Usually a user connection, because calls belong to the rep.
- **Analytics:** An app page with charts for workspace-wide metrics, and a record tab for metrics about a single account. A warehouse sync belongs outside the SDK, as a REST API app.
- **AI agents:** Attio's MCP server (`https://mcp.attio.com/mcp`) for an assistant acting as the signed-in member, or the REST API with OAuth for an agent platform on its own servers. Use an SDK app only for what happens inside Attio, such as a deferred step that hands a record to the agent and waits for its response.

## How the webhook URL model shapes trigger design

- **The vendor registers a webhook per subscription** (per form, per campaign): `activate` registers `triggerCallbackUrl` and `deactivate` removes it.
- **The vendor allows one URL per account:** Register a single webhook handler in `connection-added` that verifies and deduplicates each delivery, then forwards matching events to the relevant triggers (`handle-webhooks-and-events`).

If research doesn't make this clear, ask in round 3.
