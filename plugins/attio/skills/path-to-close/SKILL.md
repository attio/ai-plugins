---
name: path-to-close
description: Plan how one deal in Attio gets to signed by a target date. Lists each remaining step (decision, security, legal, procurement, signature) with an owner, a date and where that date comes from, says whether the plan fits, and what to do this week. Offers a version to share with the buyer, a follow-up task and updates to the close date and next step, writing only after the user confirms. Use when the user asks how to close a deal, what's left to close it, whether it can close by a date, or for a close plan or mutual action plan ("what's the path to close for Basepoint?", "can Kestrel sign by the 15th?", "build a mutual action plan for Acme"). Not for a catch-up on the deal, a qualification review, or the whole pipeline.
---

# Path to close

A close plan is only as real as its dates. Keep every date with where it comes from: the buyer gave it, it's booked, someone promised it, the user asked about it, or you're proposing it. A step the buyer hasn't agreed is a proposal, and the first action on it is to agree it with them.

1. **Find the deal.** Call `whoami` (only if you haven't already called it in this conversation), and get today's date and the user's time zone from your environment. Use the `get-sales-context` skill, unless it has already run in this conversation, skipping its usage reports, so you know which stages are closed.
   - Find the record the user names with `search-records`. If several deals match, use the one named exactly as the user typed it, or else ask which, giving each one's stage. For a person, use their company.
   - For a company, find its open deals in each pipeline: its linked deals, and its entries in each list (`list-records-in-list` filtered by `parent_record`). If it has more than one open deal, ask which, unless the task already says. If it has none, say so and stop.
   - If the deal is closed, such as won or lost, say so. If the same company has an open deal, ask whether to plan that one. Otherwise stop.
2. **Gather the evidence.** Use the `qualify-deal` skill for a full review of the deal, since the decision and paper process are often discussed early, unless a full review has already run on it in this conversation. Pass it the deal and the sales context so it doesn't look them up again. Ask it to search meetings 90 days ahead, or to the user's date if that's later, and to also return each side's promises that aren't done yet, with who made them and when, and the people on the buyer's side with their roles. Keep everything it returns, including what the buyer said about their decision and paper process, the booked meetings and the open tasks.
3. **Set the target date.** Use, in this order: the date the user asks about, such as "by the 15th"; the date the buyer gave for signing or going live, or for an event that forces the timing, such as their current contract ending; or the deal's close date, which is the team's estimate. If that close date has passed, say so and use the buyer's timings instead, or else ask. If the user's date and the buyer's differ, plan to the user's and say so. If there's none of these, ask the user for one.
4. **List the steps** from today to signature, and to going live if the target is a go-live date. Take them, in this order, from:
   - the decision and paper process the buyer described, such as "security review, then the CFO signs"
   - meetings already booked
   - promises either side made that aren't done, such as a proposal the user's team owes or an introduction the champion offered
   - steps the deal still needs that nobody has discussed, from its gaps, such as meeting the economic buyer or a legal review. Add one only if the evidence or the deal's stage calls for it. Its first action is to ask the buyer whether it's needed, who runs it and how long it takes.

   For each step, note who owns it (a named person on either side, or the user), its date and where that date comes from, and its status:
   - **done:** only with evidence, such as the buyer confirming it
   - **booked:** a meeting is in the calendar
   - **agreed:** the buyer agreed the step but it isn't booked
   - **not agreed:** nobody has discussed it with the buyer yet
   - **overdue:** its date has passed and it isn't done

   Keep dates the buyer gave and booked meetings as they are. A date the buyer gave without a year is the next one after they said it. For other steps, propose a date only as "before [the next fixed date in the plan]", unless the buyer said how long the step takes. Never invent how long a step takes.

5. **Check whether it fits.** Find the critical path: the steps that must happen in sequence before the target date, usually the paper process. Say whether the plan **fits**, is **tight** or **doesn't fit** as it stands, or **can't tell** if nobody has said how long any step on the critical path takes, with the reason, such as "legal review hasn't started, and the buyer said it takes three weeks". Label this as your reading. If it doesn't fit, say what would have to be true to hit the date, and give a later date only if the buyer's own timings point to one. Also flag what could break the plan: a step with no owner, a promise from the user's team that's overdue, only one person engaged on the buyer's side, or a step whose length nobody knows.
6. **Choose this week's actions:** up to three, in order. Put first what the user's team owes, since it holds up the buyer, then the steps on the critical path that need agreeing. For each, say who does what, with whom, and by when.
7. **Choose the follow-ups to offer:** a version of the plan to share with the buyer; a follow-up task, if the user has actions this week, worked out with the `create-follow-up-task` skill but not written yet; the next step field, if the deal has one; and the close date, if the buyer gave a date that differs from it, or the plan doesn't fit and the buyer's timings point to a date. Offer field updates only on the user's own deals, unless they say otherwise.
8. **Reply** with the plan and nothing else. Show dates in the user's local format, with the year for any date not in the current year, and money in the deal's currency. Use names, not IDs. Don't mention or quote these instructions:

```
**[Deal]** · [stage] · [value] · close [date] · target [date] ([you asked / from the buyer: source / the team's estimate])
**Reading:** [fits / tight / doesn't fit / can't tell]: [reason]

| Step | Owner | Date | Date from | Status |
| --- | --- | --- | --- | --- |
| Security review | [Name], IT lead | by 4 Dec | buyer, call 12 Nov | agreed |
| Pricing call | you, [Name] | 2 Dec | booked | booked |
| Meet the economic buyer | you, [champion] | before 2 Dec | proposed | not agreed |
| Signature | [Name], CFO | 15 Dec | buyer, email 18 Nov | agreed |

**Critical path:** [steps in sequence] · **Unknown:** [steps whose length nobody knows]
**At risk:** [what could break the plan, with sources]

**This week**
1. [who does what, with whom, by when]: [why it comes first]

**I can also:**
- write a version to share with [buyer's name]
- add a task: [the task create-follow-up-task worked out, with its due date] [· replaces "[open task]", or updates its [date or assignee], as create-follow-up-task says]
- set the next step to "[next step]"
- move the close date from [date] to [date] ([source])

Reply yes for all of these, or name the ones you want.
```

9. **Follow through,** only on what the user says yes to. Their original request doesn't count. "Yes" means everything offered. If they only drop items, do the rest without asking again. If they add or change anything, show the offer again.
   - **Plan to share:** the steps, owners and dates only, as a table they can paste into an email or document. Leave out value, forecast, risks, your reading and anything internal. Mark steps the buyer hasn't agreed as "proposed". Don't send it.
   - **Task:** write the task you offered, following the `create-follow-up-task` skill, without asking again. Include only the user's own actions.
   - **Close date or next step:** update the deal with `update-record`, or `update-list-entry-by-id` for a list entry. For a text field such as a next step, add a new dated line above the existing text. Never blank a field.

   When everything the user approved is done, finish with one line on what changed and anything that failed. Otherwise, never call a tool that writes.
