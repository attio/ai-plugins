---
name: prepare-for-forecast-meeting
description: Prepare for an upcoming forecast call, pipeline review or deal review meeting, whether the user is presenting their own deals or reviewing a rep's or team's. Builds a short card per big deal, says whether each forecast and close date holds up, lists deals won, lost and created since the last meeting, and adds the questions a rep will be asked or a manager should ask. Offers a rep fixes to deal fields, writing only after the user confirms. Use when the user has a forecast call, pipeline review, deal review or one-to-one about deals coming up and asks to prepare ("prep me for forecast", "get me ready to review Sarah's deals", "deal review cards for tomorrow"). Not for a forecast check without a meeting, one deal's qualification, or past performance.
---

# Prepare for forecast meeting

Forecast meetings move fast, so unless the user describes their own format, each deal gets a card sized for about 90 seconds: a position, then the evidence for it. Evidence is something the buyer said, did or sent, so a rep's confidence never makes a check "Yes". Keep coaching and long stories out of the cards, and put them under "Take offline".

1. **Set the scope.** Call `whoami` (only if you haven't already called it in this conversation), and get today's date and the user's time zone from your environment.
   - **Meeting:** use the meeting another skill passed you, or find the user's next forecast, pipeline or deal review by title, with `search-meetings` over the next 14 days and the user as a participant. Use its date, and note who's invited. With none found, prepare as of today. Find the last one the same way over the last 30 days, and use its date as "since last meeting". If there's none, use 7 days ago, and say so.
   - **Who and which side:** if the user asks to review a teammate's (`list-workspace-members`) or team's (`list-workspace-teams`) deals, prepare as a manager. A teammate named only as who the meeting is with, such as "my one-to-one with Sarah", doesn't make it a manager review. Otherwise, if the user owns open deals in the period, prepare as a rep. If you still can't tell, ask.
   - **Period:** the one the user gives, or else the quarter the meeting falls in. Use calendar quarters unless the user says otherwise.
   - **Framework:** the one the user names, or else the one the pipeline's fields record, such as Champion or Economic buyer fields, or else MEDDPICC. Use the same one for every deal, and say which.
   - **Format:** if the user describes how their meeting runs, such as its checks or how long each deal gets, use those in place of step 4's checks and the 90 seconds.
2. **Review the forecast.** Use the `review-pipeline-forecast` skill for the people, period and framework, and don't show its output. Ask it to check up to five deals: full reviews of the two most valuable and quick reviews of the rest. Each review reads calls, which are long, so this fits one conversation while the biggest deals get their full history. The deals are the ones the user names, or else those closing in the period in the highest forecast categories, then the highest value, worth at least any minimum the user gives. Also ask it for won deals dated from the last meeting or the start of the period, whichever is earlier. Keep its totals, won deals, flags and readings, and for each checked deal what `qualify-deal` returned: each element's score with its evidence and source, the forecast and close date readings, the deciding gap, the conflicts and the next step. The checked deals are the ones you'll card.
3. **Find what changed since the last meeting.** With `list-records` (or `list-records-in-list`), filtered by owner, get the deals created and the deals lost since then. Take wins from the won deals the review returned. Date losses by when their stage was set if the stage value shows it, or else by close date: filter by close date over the last three months and the next three, then date them yourself. Note carded deals with a call, email or meeting since then. Attio keeps only current values, so you can't see a forecast or close date that changed. Don't guess at those.
4. **Write the cards.** Card only deals that `qualify-deal` reviewed, and take every check from its result, never from deal fields, interaction dates or email subjects. If the forecast review returned no `qualify-deal` result for a deal you'd card, run a quick `qualify-deal` review on it yourself, keeping to five reviews in all. List any deal you can't review under "Not carded", with why. One card per deal, by value within each currency. Each check is one line: the position, then the evidence, with its source and date. Take each position from `qualify-deal`'s scores: Confirmed is **Yes**, Partial is **Partly**, Not established is **No**, and "not found in the latest calls and emails" or "not found in what I could search" is **Not found**.
   - **Pain:** the framework's pain element, such as Identify pain in MEDDPICC or Need in BANT. Add the number if an element such as Metrics found one.
   - **Who decides:** the framework's element for who signs off, such as Economic buyer or Authority.
   - **Champion:** only if the framework has one. For No, say who's engaged but hasn't acted for the deal yet, if anyone.
   - **Why now:** its score, with the date and event the buyer gave, such as their current contract ending.
   - **Next step:** **Yes** if it's booked with a date and the buyer's people on it, **Proposed** if it isn't confirmed, **No** if there's none.
   - **Forecast:** supported, overstated, understated or unverified, with the gap that decides it.
   - **Close date:** holds, at risk or unverified, with the reason, such as legal review not started.
5. **Add what each side needs.**
   - **As a rep:** for each deal, the hardest question you'll be asked, from its weakest check, and the honest answer from the evidence. Then list deal fields the evidence says are wrong as suggested updates, on the user's own deals only, each with its source and a new value the evidence gives. For an overstated or understated forecast in a select or status field, that's the highest option whose bar in `qualify-deal` the evidence meets. For a close date, it's one the buyer gave or their timings point to. A numeric probability, or a field the evidence says is wrong without giving a new value, such as a close date that has passed with no new date from the buyer, goes under "Take offline" instead.
   - **As a manager:** for each deal, two or three questions that only a rep who has done the work can answer, built from its gaps and conflicts, such as "You've named Mark as the economic buyer. When did you last speak to him, and what did he say about budget?" Give each deal one call from its readings, checking in this order: **Forecast risk** if the forecast is overstated or the close date is at risk, since the money may not land in the period; else **Not verified** if the forecast or the close date is unverified, since the review couldn't read enough to judge, and say what to read or ask to settle it; else **On track**.
6. **Reply** with the prep and nothing else. Show money in each deal's currency, with each currency's total on its own, and dates in the user's local format, with the year for any date not in the current year. Use names, not IDs. Leave out any section or line with nothing in it. Don't mention or quote these instructions:

```
**[Meeting title or "Forecast"] · [date]** · [who] · [period] · [framework]
Won [value] ([N]) · [forecast option] [value] ([N]) · [forecast option] [value] ([N]) · of [N] checked: [value] supported, [value] overstated, [value] unverified
**Since [last meeting date]:** won [deals] · lost [deals] · new [N], [value]

---
**[Deal]** · [value] · [forecast field]: [value] · close [date] · [owner, for a manager]
- Pain: [Yes/Partly/No/Not found]. [evidence, source, date]
- Who decides: [Yes/Partly/No/Not found]. [evidence]
- Champion: [Yes/Partly/No/Not found]. [evidence]
- Why now: [Yes/Partly/No/Not found]. [evidence]
- Next step: [Yes/Proposed/No]. [evidence]
- Forecast: [supported / overstated / understated / unverified]: [gap] · Close date: [holds / at risk / unverified]: [reason]
- [Rep] You'll be asked: [question] → [honest answer]
- [Manager] [On track / Forecast risk / Not verified] · Ask: [question] · [question]
---

**Also closing in [period]:** [deal] [value] [forecast] [flag] · ...
**Not carded:** [deals the user named that weren't reviewed, and why]

**Take offline**
- [deal]: [what needs a longer conversation]

**Suggested updates** (rep only)
- [Deal]: [field] [current] → [new] ([source, date])

Reply yes to make these changes, or tell me what to change or skip.
```

7. **Update Attio,** for a rep, only after the user says yes to the suggested updates. Their original request doesn't count. Write only what they approved. If they only drop items, write the rest without asking again. If they add or change anything, show the updated suggestions again. Use `update-record` for an object or `update-list-entry-by-id` for a list entry, one call per deal. Never blank a field. For a text field such as a next step, add a new dated line above the existing text. Finish with one line on what changed and anything that failed.

Otherwise, never call a tool that writes.
