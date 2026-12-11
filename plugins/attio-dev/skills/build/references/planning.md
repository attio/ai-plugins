# Plan before building

Read this file when starting a new Attio app or adding a feature whose surfaces, connections or data flow aren't settled yet. Don't write code or scaffold an app until the plan is agreed (or the user asks to skip planning).

For a single feature, in a new app or an existing one, skip what the prompt and repo already answer, ask only what matters for that feature, and keep the plan short.

## 1. Settle what you can before asking

1. **Start from the prompt and the repo.** Treat what they already answer as decided, such as "User connection with OAuth: each rep connects their own Acme account", and don't ask about it. Record those decisions in the plan instead of describing the repo.
2. **Work out the role** from the request, or ask if it isn't clear. The role sets the plan's defaults: a vendor building for its own product (usually published on the App Store), an Attio customer building for its own workspace, or an agency building for a client (both usually private apps). Ask for the company name and domain only when research needs them, such as for a vendor's App Store app. They're free text, so ask in plain text.
3. **Research, and say what you're looking up:** the vendor's developer docs, whether an app for the vendor is already at `https://attio.com/apps/<slug>`, and similar apps in its category. If the user built that app, this is an update, so watch for breaking changes. Otherwise, say how the new app differs from it. For an app with no vendor, research only Attio's docs. If the request names something Attio may not support, such as a calendar view, check the docs for it too. Share what you find (with sources) instead of asking. If you can't reach the web, say so once and ask the user.

[interview.md](interview.md) has the role defaults, what to research and the round 4 questions. Read it before you ask anything.

## 2. Interview

Ask in rounds of at most four questions, always with the host's question tool when it has one. Ask only questions whose answer changes the plan, each with concrete options and a recommended default. Skip what the request already answers, and combine the remaining rounds when they're short. After each round, say what you've decided and why.

Keep the questions about the problem, the people and the data. Don't ask the user to choose surfaces or components, such as a record action or a widget: you propose those in the design ([section 3](#3-choose-surfaces)).

1. **Where users work, and who acts.** Inside Attio means an App SDK app. Inside the vendor's product means a REST API app with OAuth. Often it's both, and the plan says which part goes where. Who acts (a rep, an admin, ops or no one) determines whether you need actions, settings or workflow blocks.
2. **Requirements as tasks:** "As a <who>, when <moment>, I want <result>". Map each task to a capability in [capabilities.md](capabilities.md), or explain why it isn't possible and offer an alternative. The task the user ranks first is step 1 of the build order.
3. **Vendor details** that research didn't settle.
4. **Running it:** errors, disconnecting, personal data, what admins configure, and private vs. App Store distribution.

**Stop at hard limits.** When a requirement hits a limit in [capabilities.md](capabilities.md), say so in that round and offer the workaround. For example, a chart in a record widget isn't possible because widgets show text only; offer a record tab instead, or a single metric in a widget, and ask which they want. Never carry an impossible requirement into the plan.

## 3. Choose surfaces

- Read [integration-patterns.md](integration-patterns.md) for the usual shape of this kind of app, then adjust it.
- Read the docs page for each surface before adding it to the plan (via the `attio-docs` MCP server or `https://docs.attio.com/<path>.md`).
- **Reacting to a change in Attio** ("when a deal changes stage, do X in Acme") is usually a step block that workspaces add to a workflow after one of Attio's built-in triggers. If the app needs to run on every change without workflow setup, use Attio webhooks instead ([capabilities.md](capabilities.md)).
- Plan only the App SDK part in detail. For any REST API work, point to `/rest-api/overview` and `/rest-api/tutorials/connect-an-app-through-oauth`. For AI assistants, point to `/mcp/overview`.

## 4. Write the plan

Write it in the chat unless the user asks for a file:

1. **Summary:** what the app does, who it's for, whether it's private or for the App Store, and whether it uses the App SDK, REST API, MCP or a mix.
2. **Requirements:** each task with its capability, or the limit it hit and the workaround chosen.
3. **Features by surface:** each with its id and path, such as `src/app/blocks/create-issue/`. Published ids can't change, so name each after what it does for the user.
4. **Connections:** user or workspace, OAuth or secret, and the vendor and Attio scopes. App Store review checks that each scope is needed.
5. **Data flow:** what calls what, and how webhook deliveries are verified and deduplicated.
6. **Workspace settings:** what admins configure.
7. **App Store** (skip for a private app): category, similar apps and how this one differs.
8. **Open questions:** what's still unknown and who can answer it.
9. **Build order:** smallest useful piece first, naming the skill for each step. Once the plan is agreed, build step by step using `build` and the skill for each area.

## Rules

- **Never promise a capability the docs don't show.** Say it isn't documented, and suggest testing it in a development workspace first.
- **Never guess how the vendor's API behaves.** Cite the vendor's docs page or list an open question. What you remember without checking is a guess.
- **No deprecated APIs.** Plan an experimental API only when it's clearly the best option, and flag it to the user: it can change in any release, and App Store review rejects it.
- **Plan the smallest app that meets the requirements.** Every surface, scope and setting has to be built, reviewed and supported.
