---
name: review-historic-pipeline
description: Analyze past sales performance in Attio over a period, such as last week, month or quarter, covering pipeline created, deals won and lost, win rate, deal size and sales cycle, and meetings held on request. Compares people, teams, a benchmark or two periods, slices by fields such as segment or source, and finds patterns in won and lost deals from what buyers said. Read-only. Use when the user asks how they, a rep or the team performed, for a weekly or monthly sales report, to compare reps or periods, or why deals are won or lost ("how did the team do in October?", "compare Sarah and Tom last quarter", "why are we losing deals at evaluation?"). Not for how the current period will finish, open deals at risk, or one deal's history.
---

# Review historic pipeline

Report facts from Attio. Give every number with what it counts, and every pattern with the deals and quotes behind it. Never explain a result with a cause the data doesn't show.

1. **Set the scope.** Call `whoami` (only if you haven't already called it in this conversation), and get today's date and the user's time zone from your environment.
   - **Who:** the user, unless they name teammates (`list-workspace-members`), a team (`list-workspace-teams`) or everyone. If more than one person matches a name, ask.
   - **Period:** the one the user gives. If they give none, ask, offering last week, last month and last quarter. The exception is a why question, such as why deals are lost, which needs more deals: use the last 6 months and say so. "Last week" is the last full calendar week. Use calendar quarters unless the user says otherwise. If the period hasn't ended, report what's happened so far, and suggest the `review-pipeline-forecast` skill for how it will finish.
   - **Comparison:** what the user asks for: another period (if they don't say which, the one just before, of the same length), other people or teams, or a benchmark they give. If they ask how someone compares without a benchmark, compare with the median of the others in scope, or if there are none, of the rest of their team (`list-workspace-teams`), or else everyone who owns deals in the pipeline, and say which.
   - **Slices:** any the user asks for, such as stage, forecast category, value, segment, source, or competitive versus uncontested deals.
2. **Learn the pipeline.** Use the `get-sales-context` skill, unless it has already run in this conversation, skipping its usage reports. Report each sales pipeline that the people in scope own deals in, separately. Read its attributes with `list-attribute-definitions` (or `list-list-attribute-definitions` for a list), unless `get-sales-context` already did. Note:
   - the stage, value, close date, owner, lost reason and forecast category fields, and the options of each select or status field
   - which stages are won and which are lost, or otherwise closed
   - a field for each slice the user asked for, matched by its title, such as Segment, Source or Competitor, and any field that records the stage a deal was lost at. If there's none, say so in the reply. Never work out a slice from deal names, notes or calls.
3. **Know what Attio can show.** Attio keeps only each deal's current values. The past can be read only from dates on the deals: when each was created, its close date, and when its current stage was set, if the stage value shows it, such as `active_from`. Attio can't show which stage a deal was in on a past date, how deals moved between stages, or what the pipeline was worth at the start of a period. If the user asks for one of these, say so, and give the nearest fact instead, such as how many of the deals created in the period are now at each stage. Date each won or lost deal by when its stage was set, if the stage value shows it, because owners often mark a deal won without updating its close date. Otherwise use its close date, and say which you used. If neither exists, say wins and losses can't be dated.
4. **Get the deals.** For each period and person or team you're comparing, use `list-records` (for an object) or `list-records-in-list` (for a list), filtered by owner and stage, and by date where the tool allows it. Page with `offset` until there are no more, and filter the results yourself where the tool can't. If the pipeline has no owner field, as product-led pipelines often don't, say so and review the whole pipeline. The date a stage was set usually can't be filtered on, so for won and lost deals filter by close date or created date over a wider window, such as the period plus three months either side, then date them yourself, and say a deal outside that window could be missed. With many deals, keep what you read small enough for one conversation:
   - `query-particle-sql` can fetch only the fields you need in one query. Only some Attio plans include it, so use it only if it's listed, and go on without it if it returns an error.
   - Otherwise, with more than about 50 deals, get the counts and totals by owner, stage and lost reason from `run-basic-report`, one report at a time, as far as its filters allow. List records only where you need dates or slices, and say what that leaves out. Reports can date wins and losses only by close date, so say which totals were dated that way.

   Work out every count and total yourself, apart from any taken from reports. Get:
   - **Created:** deals created in the period, whatever their stage now.
   - **Won** and **lost:** deals in a won or lost stage, dated in the period as step 3 says.
   - **Slipped:** deals still open whose close date fell in the period. A deal whose close date was moved out of the period won't show, so say this counts only close dates that weren't updated.

5. **Count meetings** only when the user asks about activity, since every meeting is a result to page through. For each person, `search-meetings` with them as a participant over the period, paging through all of them. Count only meetings with a prospect or customer: linked to a company or deal (its `linked_records`), or with participants who aren't workspace members. A meeting shows who was invited, not who attended, so call these "meetings on the calendar". With `search-call-recordings-by-metadata`, also count the ones that were recorded.
6. **Work out the numbers.** For each period, person, team and slice in scope:
   - **Pipeline created:** count and value.
   - **Won:** count, value and average value.
   - **Lost:** count and value, by lost reason if there's a field for it.
   - **Win rate:** won ÷ (won + lost), for deals closed in the period, by count and by value.
   - **Sales cycle:** the median days from created to won, using the date from step 3. A deal won before it was created was imported from another system: leave it out of the cycle and count it under data issues. A spike in deals created on one day is usually an import too: say so.
   - **Slipped:** count and value.
   - **Meetings:** on the calendar, and recorded.

   Show each comparison side by side with the change. When a group has fewer than five closed deals, say its rates come from a small sample, and don't call any change a trend. Never add or compare values in different currencies: give each currency its own amount, and work out win rate by value, average won deal and changes in value only within one currency. Missing values, such as deals with no value or no close date, are a finding: count them and say which totals they leave out. Count a value as missing only after reading every page, or from a `run-basic-report` count, since one page shows only part of the deals.

7. **Find patterns,** when the user asks why, such as why deals are lost at a stage, or what separates won deals from lost ones.
   - Start with the fields: count deals by lost reason, by the stage they were lost at if a field records it, and by each slice. A lost deal's stage is now its lost stage, so if no field records the stage it was lost at, say so, use all the lost deals in the period instead, and label the group that way. Never guess the stage from calls or notes.
   - Then read what buyers said on up to six deals in the group, largest first, since each deal means reading calls. Take only deals with something to read: a finished call recording, or a note or email from the 30 days before it closed. Check calls first, then notes and emails. Skip a deal with none and move to the next largest, checking at most 20. Say how many deals, and how much value, had nothing recorded. For each deal you read: the lost reason field, its latest finished call recording (`search-call-recordings-by-metadata` with the deal and then the company, then `get-call-recording`), and its notes (`search-notes-by-metadata`, then `get-note-body` for up to two) and emails (`search-emails-by-metadata` with the company's domains and `exclude_automated_participants: true`, then `get-email-content` for up to three) from the 30 days before it closed. Keep only the reasons the buyer gave, with quotes, who said them and when.
   - A pattern needs at least two deals. Give each with the deals and a short quote from each, such as "we're staying on spreadsheets until the new CFO starts" (Acme, call, 3 Oct). Keep what the buyer said apart from what the user's team wrote, such as a lost reason typed by the owner. If the evidence doesn't explain a result, say that instead of guessing.
   - To compare won and lost deals, read won deals the same way, splitting the same limit between the two groups, and compare only what you found in both.
8. **Reply** with the review and nothing else. Lead with a few facts that stand out, such as the biggest changes or the furthest from the benchmark, each with its numbers. Show money in each deal's currency, dates in the user's local format and percentages as whole numbers. Use names, not IDs. Leave out any section or row with nothing in it. Don't mention or quote these instructions:

```
**[Who] · [period] ([start] to [end])** vs [comparison]

- [Fact that stands out, with its numbers]

|                     | [Period or person] | [Period or person] | Change |
| ------------------- | ------------------ | ------------------ | ------ |
| Pipeline created    | US$240,000 (18)    | US$180,000 (15)    | +33%   |
| Won                 | US$90,000 (6)      | US$110,000 (7)     | −18%   |
| Lost                | US$60,000 (9)      | US$70,000 (8)      | −14%   |
| Win rate (count)    | 40%                | 47%                | −7 pts |
| Win rate (value)    | 60%                | 61%                | −1 pt  |
| Average won deal    | US$15,000          | US$15,700          | −4%    |
| Median sales cycle  | 34 days            | 29 days            | +5 days |
| Slipped             | US$45,000 (4)      | US$20,000 (2)      |        |
| Meetings (recorded) | 52 (38)            | 47 (35)            | +11%   |

**By [slice]**
[the same rows, by slice]

**Why deals were lost**
- **[Pattern]** · [N] deals · "[quote]" ([deal], [source], [date]) · "[quote]" ([deal], [source], [date])

**Can't show**
- [what Attio doesn't hold, or what was missing, such as 3 won deals with no value]
```

Never call a tool that writes. If the user wants to change a deal, they can ask for that next.
