# The interview

Read this file before you ask the first question when planning an app.

Docs: `/share/the-publication-lifecycle`, `/share/private-invites`, `/share/publishing-to-the-app-store`, `/sdk/guides/authenticating-to-external-services`, `/sdk/server/connections/connections`, `/sdk/guides/cleaning-up-on-uninstall`.

## Role defaults

- **A vendor building for its own product:** App Store distribution (with a listing and Attio review) and OAuth so customers don't have to paste API keys. Focus the plan on minimal scopes, self-serve setup and the listing.
- **An Attio customer building for its own workspace:** A private app shared by invite, with no listing or review, using whatever auth the vendor offers (an API key in a secret connection is often enough). Focus the plan on getting something useful working quickly and matching their data model.
- **An agency building for a client:** A private app (sometimes shared across several clients) with a workspace connection owned by the client's admin. Focus the plan on handover: settings the client can change and who owns the vendor and developer accounts.

An unpublished app can be installed in at most 25 workspaces (`/share/private-invites`). Beyond that, the plan needs the App Store.

## What to research

Look these up in the vendor's docs. Never assume how a vendor's API works when the docs don't say; ask in round 3 instead.

- **OAuth 2.0 or API key:** An OAuth or secret connection. OAuth requires the authorization code flow and registering Attio's redirect URL with the vendor. A secret connection holds one string, so a key plus a secret needs an agreed format.
- **Whether a credential belongs to a person or an account:** A user or workspace connection. A user connection also attributes actions to that person in the vendor.
- **Webhook events, and how deliveries are verified:** Determines whether triggers are possible at all. If the vendor doesn't sign webhooks, note the risk in the plan and suggest a mitigation such as a secret in the URL.
- **Webhook URL model:** With one URL per subscription, each trigger registers its own URL in `activate`. With one URL per account, one webhook handler is registered on connect and shared by every workflow.
- **Rate limits:** Sets batch sizes for bulk actions and determines which step errors should be `retryable`.
- **Pagination, search and data volume:** Determines whether dropdowns can search as the user types, how much work fits within the 30-second timeout and whether a full sync is feasible.
- **Async jobs with a callback URL:** Whether a deferred step is needed.
- **Sandbox or test accounts:** How the developer (and Attio's reviewers, for an App Store app) can test the integration.

## Round 4: running it

- **What should users see when the vendor is down or a key is wrong?** Determines the error messages and which workflow failures get their own error outcomes.
- **What happens on disconnect?** Determines what `connection-removed` and trigger `deactivate` need to clean up in the vendor. There's no uninstall event.
- **Does personal data pass through, and where to?** Determines the listing's consent text and what must never be logged.
- **What do admins configure?** Workspace settings (defaults, mappings and toggles — never secrets).
- **Private or App Store?** Publishing to the App Store requires a listing, a submission video and Attio's review, and rules out experimental APIs.
