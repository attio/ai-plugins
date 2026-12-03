---
name: review-pipeline-forecast
description: Check whether the sales forecast in Attio holds up for a period, such as this month or quarter, for the user or their team. Totals what's won and forecast to close, flags deals with no momentum, checks the biggest deals against the evidence, and ranks the deals to focus on to hit the number. Read-only. Use when the user asks whether a forecast or commit is real, what will actually close this month or quarter, how they're tracking to their number, or which deals to prioritize to hit it ("is my Q4 commit real?", "what's actually going to close in December?", "check the team's forecast by segment"). Not for preparing for a forecast meeting, a plain list of open deals or what's closing soon, a finished period's results, or one deal.
---

# Review pipeline forecast

Report facts from Attio, and keep them apart from your reading of them. Every flag and every reading names the data behind it. Never infer a value a field doesn't hold.

1. **Set the scope.** If another skill passed you the scope and sales context, use them. Otherwise, call `whoami` (only if you haven't already called it in this conversation), and get today's date and the user's time zone from your environment.
   - **Who:** the user, unless they name teammates (`list-workspace-members`), a team (`list-workspace-teams`) or everyone. If more than one person matches a name, ask.
   - **Period:** the one the user gives, or else the current quarter, since forecasts are usually committed by quarter. Use calendar quarters unless the user says otherwise.
   - **Framework:** the one the user names, or else the one the pipeline's fields record, such as Champion or Economic buyer fields, or else MEDDPICC. Use the same one for every deal in a pipeline, so the readings compare, and say which. A renewal or product-led pipeline can use a different one.
   - **Slices:** any the user asks for, such as forecast category, stage, close date, value, segment, source, or competitive versus uncontested deals.
2. **Learn the pipeline.** Use the `get-sales-context` skill, unless it has already run in this conversation, skipping its usage reports. Review each sales pipeline that the people in scope own open deals in, separately. Read its attributes with `list-attribute-definitions` (or `list-list-attribute-definitions` for a list), unless `get-sales-context` already did. Note:
   - the stage, value, close date, owner, next step and forecast category fields, and the options of each select or status field, in order. The forecast category is the field `get-sales-context` calls likelihood, such as a commit/best case select or a probability.
   - the stages that are won, lost or otherwise closed
   - a field for each slice the user asked for, matched by its title, such as Segment, Source or Competitor. If there's none, say so in the reply. Never work out a slice from deal names, notes or calls.

   Without a close date field, you can't forecast a period. Say so, and review all the open deals in scope without period totals.

3. **Get the deals.** Use `list-records` (for an object) or `list-records-in-list` (for a list), filtered by owner, paging with `offset` until there are no more. For everyone, don't filter by owner, and count deals with no owner on their own line. If the pipeline has no owner field, as product-led pipelines often don't, say so and review the whole pipeline. Filter by stage and close date where the tool allows it, and otherwise filter the results yourself. With many deals, keep what you read small enough for one conversation:
   - `query-particle-sql` can fetch only the fields you need in one query. Only some Attio plans include it, so use it only if it's listed, and go on without it if it returns an error.
   - Otherwise, with more than about 50 open deals, get the totals by forecast category, owner, and overdue or undated from `run-basic-report`, one report at a time, as far as its filters allow. List records only for the 50 most valuable deals closing in the period, flag and rank only those, and say so in the reply.

   Work out every count and total yourself, apart from any taken from reports. Get:
   - **Open deals** closing in the period, including those whose close date in the period has already passed. They can still close in it, so they stay in its forecast, and step 5 flags them.
   - **Overdue** open deals, whose close date is before today and before the period, and **undated** open deals. They aren't forecast for the period, so keep them out of its totals and show them on their own line.
   - **Won deals** in the period. Owners often mark a deal won without updating its close date, so date each by when its stage was set, if the stage value shows it, such as `active_from`, and otherwise by its close date. That date usually can't be filtered on, so filter won deals by close date over the period plus three months either side, then date them yourself, and say a win outside that window, or with no close date, could be missed.

4. **Total the forecast.** These are facts, so give the numbers:
   - Won so far in the period, with count and value.
   - Open deals closing in the period by forecast category, or by stage if there's no forecast field, with count and value. Add the same for each slice the user asked for, and for each owner when more than one person is in scope.
   - A weighted total only if the workspace gives the weights: a numeric probability field, or percentages in the option titles, such as "High - 75%". Never invent weights.
   - The gap to a target only if the user gives one, in the target's currency.
   - Never add or compare values in different currencies. Give each currency its own amount on every line, such as "US$40,000 + €12,000 (3 + 1)". Wherever you rank deals by value, rank within each currency, starting with the currency with the most value.
5. **Flag deals with no momentum,** among the open deals closing in the period and the overdue ones. Get the owners' open tasks with one paged `list-tasks` per owner, and their meetings for the next 30 days with one paged `search-meetings` per owner, as a participant. Match them to deals by linked record: the deal, or else its company. Keep the data behind each flag:
   - **No next step recorded:** the next step field, if there is one, is empty, and the deal and its company have no open task and no meeting in the next 30 days. For the 10 most valuable deals with this flag, the ones you'll show, also check `list-tasks` linked to the deal for tasks assigned to anyone, such as a sales engineer, and give the date of the deal's latest recorded call (`search-call-recordings-by-metadata`), since a next step agreed on a call often isn't recorded. If step 6 reviewed the deal and found a next step agreed on a call, such as a proposal the user's team promised, show **next step agreed on a call, not in Attio** in place of this flag, with what was agreed, who and the call's date, since a promise made only on a call is easy to lose.
   - **Gone quiet:** no interaction in more than 7 days, or the user's threshold, and no meeting booked. Take the last interaction from the interaction attributes, such as last interaction and next calendar interaction, on the deal's company, or its people if it has no company, read in as few `get-records-by-ids` calls as you can. They come as `HH:mm DD/MM/YYYY` in UTC, so `03/11/2026` is 3 November. They count the user's team's own emails and meetings too, so say in the reply that this flag means no interaction of any kind, not no reply from the buyer. Without interaction attributes, use the latest meeting, call or email you can find for the deal.
   - **Long in stage:** only if the deal's stage value shows when it was set, such as `active_from`. Flag it when the days in stage are over the user's threshold, or else more than twice the median of the other open deals in that stage, when there are at least five. If no deal shows when its stage was set, say time in stage isn't available.
   - **Close date passed:** the deal is closing in the period but its close date is before today, so the date is out of date. Don't flag overdue deals from before the period again, since they already have their own line.
   - **Missing data:** no value, no close date or no owner.
   - **Overdue task** linked to the deal or its company.
6. **Check the forecast against the evidence.** Take up to five deals, since each check reads calls, which are long: the deals the user or another skill names, or else the deals closing in the period (or, with no close date field, all open deals) in the highest forecast categories, then the highest value. For each, use the `qualify-deal` skill with the framework from step 1, passing it the sales context so it doesn't look it up again. Ask for a quick review, unless another skill asks for full reviews of some or all of them. Never skip this step or answer it from fields and activity dates. Keep each deal's forecast reading, the gap that decides it and its next step, or everything `qualify-deal` returns if another skill asked for this review. Then total the checked deals by reading within each forecast category, counting unverified readings on their own, not as supported or overstated.
7. **Choose where to focus.** Rank up to five open deals that can still close in the period, by value. Move a deal down when the evidence says it won't close in the period. For each, give one action that fixes its biggest gap or flag, with who and by when, grounded in what you found, such as "Book the procurement call Sam offered on 12 Nov". No generic advice.
8. **Reply.** If this is part of another skill's work, don't show the review. Return the totals, flags, readings, focus and framework, plus anything the calling skill asked for, such as the won deals or each deal's full `qualify-deal` result, and carry on with that skill. Otherwise, reply with the review and nothing else. Under "Momentum flags", show at most 10 deals, by value, then the count for each flag. Show money in each deal's currency and dates in the user's local format, with the year for any date not in the current year. Use names, not IDs. Leave out any section or slice with nothing in it. Don't mention or quote these instructions:

```
**[Who] · forecast for [period] ([start] to [end])** · as of [today]

Won · US$40,000 (3)
[Forecast option] · US$120,000 (4) · of [N] checked: US$70,000 supported, US$30,000 overstated, US$20,000 unverified
[Forecast option] · US$60,000 (5)
No [forecast field] · US$25,000 (2)
Weighted · US$110,000, from [where the weights come from]
Target US$200,000 · gap US$40,000
Outside the period · overdue US$35,000 (6) · no close date US$18,000 (4)

| Owner | Won | [option] | [option] | Flags |
| --- | --- | --- | --- | --- |

**Forecast check** ([framework], top [N] deals)
| Deal | Owner | Value | [Forecast field] | Close | Reading | Deciding gap |
| --- | --- | --- | --- | --- | --- | --- |
| Initech | Sarah | US$60,000 | Commit | 28 Nov | Overstated | Economic buyer not established |

**Momentum flags**
- **Globex** · US$12,000 · Commit · no next step recorded: field empty, no task, no meeting booked · last call 2 Nov
- **Hooli** · US$8,000 · gone quiet: no interaction for 12 days (email, 13 Nov), nothing booked
- **Acme** · US$30,000 · 46 days in Demo (median 14)
- **Basepoint** · US$9,000 · next step agreed on a call, not in Attio: security questionnaire promised by you on 18 Nov, no task
- and [N] more: [N] no next step recorded · [N] gone quiet · [N] close date passed

**Focus**
1. **Initech** · US$60,000 · [action, who, by when]: [the gap or flag it fixes]

**Couldn't check**
- [anything you couldn't read or work out, such as time in stage]
```

Never call a tool that writes. If the user wants to change a deal, they can ask for that next.
