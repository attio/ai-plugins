# Attio AI plugins

Plugins that bring [Attio](https://attio.com) to AI assistants and coding agents, including Claude, Claude
Code, ChatGPT, Codex, Cursor and Antigravity. Each plugin bundles [Agent Skills](https://agentskills.io) and, where it needs
workspace access, the [Attio MCP server](https://docs.attio.com/mcp/overview).

<!-- BEGIN GENERATED: plugins -->

| Plugin                           | Description                                         |
| -------------------------------- | --------------------------------------------------- |
| [`attio`](plugins/attio)         | Build pipeline, advance deals, and grow accounts.   |
| [`attio-dev`](plugins/attio-dev) | Plan, build and review Attio apps with the App SDK. |

<!-- END GENERATED: plugins -->

## Skills

<!-- BEGIN GENERATED: skills -->

### `attio`

| Skill                                                                                        | Description                                                                                                                                                                                                   |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`analyze-call-recording`](plugins/attio/skills/analyze-call-recording/SKILL.md)             | Analyze a recorded call in Attio.                                                                                                                                                                             |
| [`create-follow-up-task`](plugins/attio/skills/create-follow-up-task/SKILL.md)               | Create the follow-up task in Attio for one deal, company or person.                                                                                                                                           |
| [`design-data-model`](plugins/attio/skills/design-data-model/SKILL.md)                       | Design and create objects, attributes, relationships, lists and views in the user's Attio workspace, building on the standard objects and writing only after the user approves the whole draft.               |
| [`draft-follow-up-email`](plugins/attio/skills/draft-follow-up-email/SKILL.md)               | Draft a follow-up email after a call or meeting, in the user's own voice, from what was actually said.                                                                                                        |
| [`end-of-day`](plugins/attio/skills/end-of-day/SKILL.md)                                     | Update the user's Attio deals from a day of sales calls.                                                                                                                                                      |
| [`get-customer-feedback`](plugins/attio/skills/get-customer-feedback/SKILL.md)               | Gather customer feedback from Attio, either across every customer for one product feature or topic, or everything one customer has said.                                                                      |
| [`get-deal-context`](plugins/attio/skills/get-deal-context/SKILL.md)                         | Gather what's happening on one deal in Attio.                                                                                                                                                                 |
| [`get-my-pipeline`](plugins/attio/skills/get-my-pipeline/SKILL.md)                           | Show the user's open Attio deals, from whichever object or list holds their pipeline, grouped by stage, with totals, each deal's next task or meeting, and the deals that need attention.                     |
| [`get-sales-context`](plugins/attio/skills/get-sales-context/SKILL.md)                       | Work out how the user sells in Attio, so you or another skill can work in their workspace.                                                                                                                    |
| [`handle-objections`](plugins/attio/skills/handle-objections/SKILL.md)                       | Help the user handle a buyer's objections, such as price, timing, a competitor, security or a missing feature.                                                                                                |
| [`humanize-text`](plugins/attio/skills/humanize-text/SKILL.md)                               | Edit a draft so it reads as written by a person, not an AI, without changing what it says.                                                                                                                    |
| [`log-activity`](plugins/attio/skills/log-activity/SKILL.md)                                 | Log something that happened, such as a phone call or site visit, as an activity in the user's Attio workspace, linked to the right deal, company and people.                                                  |
| [`map-stakeholders`](plugins/attio/skills/map-stakeholders/SKILL.md)                         | Map who's involved in one deal in Attio and how they relate to each other.                                                                                                                                    |
| [`onboarding`](plugins/attio/skills/onboarding/SKILL.md)                                     | Get a new user started with the Attio plugin.                                                                                                                                                                 |
| [`path-to-close`](plugins/attio/skills/path-to-close/SKILL.md)                               | Plan how one deal in Attio gets to signed by a target date.                                                                                                                                                   |
| [`prepare-for-call`](plugins/attio/skills/prepare-for-call/SKILL.md)                         | Prepare the user for an upcoming call or meeting with a prospect or customer.                                                                                                                                 |
| [`prepare-for-forecast-meeting`](plugins/attio/skills/prepare-for-forecast-meeting/SKILL.md) | Prepare for an upcoming forecast call, pipeline review or deal review meeting, whether the user is presenting their own deals or reviewing a rep's or team's.                                                 |
| [`qualify-deal`](plugins/attio/skills/qualify-deal/SKILL.md)                                 | Check how well qualified one deal in Attio really is, against the user's sales framework or MEDDPICC.                                                                                                         |
| [`review-historic-pipeline`](plugins/attio/skills/review-historic-pipeline/SKILL.md)         | Analyze past sales performance in Attio over a period, such as last week, month or quarter, covering pipeline created, deals won and lost, win rate, deal size and sales cycle, and meetings held on request. |
| [`review-pipeline-forecast`](plugins/attio/skills/review-pipeline-forecast/SKILL.md)         | Check whether the sales forecast in Attio holds up for a period, such as this month or quarter, for the user or their team.                                                                                   |

### `attio-dev`

| Skill                                                                                        | Description                                                                                                                                                                                                                                 |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`add-app-logging`](plugins/attio-dev/skills/add-app-logging/SKILL.md)                       | Writes and tidies log lines in Attio apps built with the App SDK, with fixed messages, run ids and no personal data or tokens.                                                                                                              |
| [`build`](plugins/attio-dev/skills/build/SKILL.md)                                           | Plans and builds new Attio apps and app features with the App SDK (the `attio` npm package).                                                                                                                                                |
| [`build-workflow-blocks`](plugins/attio-dev/skills/build-workflow-blocks/SKILL.md)           | Builds Attio workflow trigger and step blocks with `block.ts`, `configurator.tsx`, `execute.ts`, `finish.ts`, `activate.ts`, `trigger.ts`, `deactivate.ts`, outcomes, `ErrorOutcome`, options providers, config schemas and deferred steps. |
| [`design-app-ui`](plugins/attio-dev/skills/design-app-ui/SKILL.md)                           | Builds Attio app UI with `attio/client`, including record, bulk and object actions, widgets, record tabs, pages, dialogs, forms, toasts, settings pages, GraphQL queries and charts.                                                        |
| [`handle-webhooks-and-events`](plugins/attio-dev/skills/handle-webhooks-and-events/SKILL.md) | Writes Attio app webhook handlers (`*.webhook.ts`) and connection events (`*.event.ts`) with createWebhookHandler, signature checks using crypto.subtle or timingSafeEqual, kv deduplication and cleanup on uninstall.                      |
| [`review-code`](plugins/attio-dev/skills/review-code/SKILL.md)                               | Reviews Attio app code built with the App SDK, from a diff or pull request to a whole app before App Store submission, and reports findings with file:line, severity and fix, plus a verdict.                                               |
| [`upgrade-app-sdk-version`](plugins/attio-dev/skills/upgrade-app-sdk-version/SKILL.md)       | Upgrades an Attio app to a newer version of the `attio` package.                                                                                                                                                                            |
| [`write-api-client`](plugins/attio-dev/skills/write-api-client/SKILL.md)                     | Writes the server code in an Attio app that calls a third-party service's API.                                                                                                                                                              |

<!-- END GENERATED: skills -->

## Install

This repository is a plugin marketplace for Claude Code, Codex and Cursor. Antigravity installs each plugin
from its folder. Install the plugins you want:

<!-- BEGIN GENERATED: install -->

In Claude Code:

```
/plugin install attio --marketplace attio/ai-plugins
/plugin install attio-dev --marketplace attio/ai-plugins
```

In Codex:

```
codex plugin marketplace add attio/ai-plugins
codex plugin add attio@attio
codex plugin add attio-dev@attio
```

In Cursor, add the marketplace, then install the plugins from **Customize**:

```
cursor-agent plugin marketplace add https://github.com/attio/ai-plugins
```

In Antigravity:

```
agy plugin install https://github.com/attio/ai-plugins/plugins/attio
agy plugin install https://github.com/attio/ai-plugins/plugins/attio-dev
```

<!-- END GENERATED: install -->

The `attio` plugin connects to the Attio MCP server. Sign in with your Attio account when your client
asks. The assistant can only see and change what your Attio permissions allow.

## Updates

To get the latest version of a plugin:

- **Claude Code:** run `claude plugin update <plugin>@attio` in a terminal, or turn on auto-update for the
  `attio` marketplace in `/plugin` under Marketplaces. Run `/reload-plugins` to load the new version.
- **Codex:** checks for updates when it starts. Run `codex plugin marketplace upgrade attio` to check now.
