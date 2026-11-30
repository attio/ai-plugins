---
name: qualify-deal
description: Check how well qualified one deal in Attio really is, against the user's sales framework or MEDDPICC. Scores each element only on what the buyer said, did or sent in calls, emails, notes and meetings, and compares that with the deal's forecast category, stage and close date. Read-only. Use when the user asks how well qualified a deal is, for a MEDDPICC, MEDDICC, BANT or other qualification review, for a deal review or deal inspection of one deal, or whether a deal really belongs in its forecast category ("run MEDDPICC on Basepoint", "is Kestrel really commit?"), or when another skill needs a deal's qualification. Not for a catch-up on a deal, whether it can close by a date, or who the stakeholders are.
---

# Qualify deal

Qualification separates what the buyer has confirmed from what the team believes. The buyer is everyone on the prospect's or customer's side of the deal. Evidence is something they said, did or sent. What the user's team said, asked, assumed or typed into a field is a claim, not evidence, so never fill a gap with an inference.

1. **Find the deal.** If another skill passed you the sales context (the pipeline, its stages, field slugs, the user and the date), use it. Otherwise, call `whoami` (only if you haven't already called it in this conversation), get the current date and the user's time zone from your environment, and use the `get-sales-context` skill if it hasn't run in this conversation, skipping its usage reports.
   - Find the record the user names with `search-records`. If several deals match, use the one named exactly as the user typed it, or else ask which, giving each one's stage. If the deal you'd use is closed and its company has an open deal, ask which they mean. For a person, use their company.
   - For a company, find its open deals in each pipeline: its linked deals, and its entries in each list (`list-records-in-list` filtered by `parent_record`). Skip closed ones, such as won, lost, churned or renewed. If it has more than one open deal, ask which, unless the task already says. If it has none, say so and stop.
   - If the deal is a list entry, search by the record it's on wherever these steps say to search by the deal.
2. **Choose the framework.** Read the deal's attributes with `list-attribute-definitions` (or `list-list-attribute-definitions` for a list), unless they're already known. Note the fields that record a framework, and the stage, value, close date, owner, next step and forecast category fields. The forecast category is whatever records how likely the deal is to close, such as a commit/best case select or a probability, which `get-sales-context` calls likelihood. Values in these fields are the team's claims, to check against the evidence.

   Use the framework another skill passes you, or the one the user names, with their definitions if they give them. Otherwise, use the one the deal has fields for, such as Champion, Economic buyer or Metrics. Otherwise, use MEDDPICC, since scoring needs a fixed list, and say so. MEDDPICC fits new-business deals with a buying group. For an account-management or product-led pipeline, such as renewals or self-serve upgrades, or a small deal with one decision maker, use only the checks that fit, such as need, authority, timing and next step, and say which:
   - **Metrics:** a measurable outcome the buyer expects, with a number or a specific, such as hours saved or revenue at stake. "Better visibility" isn't a metric.
   - **Economic buyer:** who signs off the budget. Confirmed only when someone on the buyer's side has said who it is and that person has engaged: replied, joined a call or acted on the deal. Named, or written to without a reply, is partial.
   - **Decision criteria** and **decision process:** what the buyer said they'll judge options on, and the steps, people and dates they described between now and a decision.
   - **Paper process:** contracts, legal, security review, procurement and who signs, with timings. Late-stage deals most often slip here.
   - **Identify pain:** the business problem the buyer described, who owns it, and what happens if it isn't fixed. A feature request is pain only if the buyer tied it to a business impact.
   - **Champion:** someone on the buyer's side with influence who has acted for the deal when the user's team wasn't there, such as introducing the economic buyer, sharing internal information, setting up an internal meeting or pushing a timeline. Someone friendly and responsive who has done none of this is a contact, not a champion.
   - **Competition:** the alternatives the buyer named, including doing nothing or building their own, and what they said about how the user's product compares.

   Whatever the framework, also check two things that decide whether a deal closes on time:
   - **Why now:** a dated event, from the buyer, that makes the timing matter, such as a contract ending or a launch. Score it like an element.
   - **Next step:** booked, with a date and the buyer's people on it, or only proposed.

3. **Gather the evidence,** from when the deal was created, or the last 12 months if it's older. Reuse anything already read in this conversation. Run searches that don't depend on each other in parallel, then read what they return in parallel too.
   - **Calls:** `search-call-recordings-by-metadata` with the deal and then the company as `related_record_ids`. Read the three most recent finished recordings with `get-call-recording`, counting each meeting once, plus the earliest one, where pain and metrics are usually discussed. Transcripts are long, so keep only the evidence for each element, and anything the calling skill asks for, with quotes, speakers and times. If a recording found by semantic search can't be opened, use the passage the search matched, and say you couldn't read the whole call.
   - **Emails:** `search-emails-by-metadata` with the company's domains and `exclude_automated_participants: true`, paging until there are no more or you have 50. Read up to 10 with `get-email-content`, preferring emails from the buyer and subjects about pricing, contracts, security, procurement, decisions or dates. If an email can't be read, use its subject and snippet.
   - **Notes:** `search-notes-by-metadata` for the deal and the company, then `get-note-body` for up to five of the latest.
   - **Meetings:** two `search-meetings` calls, since a call takes one object: one with `related_record_object` and `related_record_ids` set to the deal, and one set to the company. Search from when the deal was created to 30 days ahead, or further if the calling skill asks. A meeting's `participants` shows who was invited, not who attended.
   - **Tasks:** `list-tasks` for open tasks linked to the deal or the company.
   - **People:** the deal's people and anyone on the buyer's side from the evidence, with their job titles, read together with `get-records-by-ids`. Leave out the user's team: workspace members (`list-workspace-members`) and anyone at the user's own email domain.

   A company can have other deals, renewals and support going on. Anything linked to another deal is about that deal. Anything linked only to the company counts for this deal only if it includes the deal's people or is about this deal. If none of the company's evidence ties to another deal, count all of it for this one, and say so.

   Then, for up to four elements that decide the forecast and still have no evidence, such as economic buyer, decision process, paper process and champion, run one `semantic-search-call-recordings` and one `semantic-search-emails` (with `include_emails_of_others` and `exclude_automated_participants` set to true), phrased as the buyer would say it and including the company's name, such as "at Basepoint the CFO signs off anything over this". Keep only matches from this company. The search covers the whole workspace, so a miss doesn't show the evidence isn't there. Run these searches one at a time, since semantic search is limited to two requests a second for the whole workspace. If one is rate limited, wait for the retry time it gives and try once more. If it fails again, add it to **Not read**, and score that element "not found in what I could search".

   **Quick review:** when another skill asks for one, read only the latest recording, the five latest emails, the upcoming meetings and the open tasks. Skip the semantic searches, unless you found no calls or emails at all for the deal and the company: then run one of each, with the company's name, to find evidence that wasn't linked. Score any element you still couldn't confirm "not found in the latest calls and emails", not "not established".

4. **Score each element.** Give its evidence first, then its score:
   - **Confirmed:** specific, from the buyer, and ideally from more than one person or source.
   - **Partial:** vague, second-hand, out of date, or from only one person when it needs more.
   - **Not established:** no evidence from the buyer, including when only a field, a note by the user's team or something the user's team said supports it. Write "not found in what I read", not "never discussed".

   A date the buyer gives without a year, such as "by 15 January", is the next one after they said it. Quote short phrases with who said them and when, such as "we lose about two days a month reconciling" (Dana Liu, call, 3 Nov). When sources disagree, the most recent wins, and note the conflict. List every conflict between a field and the evidence, such as an Economic buyer field naming someone who hasn't appeared on any call or email while the buyer named someone else.

5. **Compare with the deal record,** for an open deal. Give each reading with its evidence, and label it as your reading:
   - **Forecast:** whether the evidence supports the deal's forecast category: **supported**, **overstated** or **understated**, with the one gap that decides it. Judge the deal against the bar for its own category, not the top one. The top category, such as commit, needs what most often makes a committed deal slip to be settled: the framework's elements about who decides and how, confirmed (in MEDDPICC: economic buyer, decision process and paper process; in BANT: authority and timing), a dated reason to buy now, and a booked next step. A best case or middle category needs confirmed pain, a named economic buyer, and a date or event from the buyer. Anything below needs confirmed pain. For a probability field, treat 70% and over as the top category and 40% to 69% as the middle one, and say you did. The forecast is understated when the evidence meets the bar of a higher category than the one recorded. It's **unverified**, not overstated, when the gap that decides it is only "not found in the latest calls and emails" or "not found in what I could search". If the user names a category the deal doesn't record, such as "is it really commit?" when the workspace has no forecast field, test the deal against that bar, and say Attio doesn't record a forecast for it. With no forecast field and no category named, say whether the evidence supports the deal closing by its close date.
   - **Close date:** whether the buyer gave it or it's the team's estimate, and whether it **holds** or is **at risk**: can the steps the buyer described fit before it? After a quick review that found none of the buyer's steps, it's **unverified**.
   - **Stage:** only if the stage names a milestone the evidence doesn't show, such as Negotiation with no pricing discussed.

   For a closed deal, skip this step and step 6. Instead, say which elements were in place and which were missing when it closed.

6. **Find the gaps to close.** Choose the two or three gaps most likely to stop the deal closing by its close date. For each, give one specific action, with who and by when, grounded in this deal, such as "Ask Dana to introduce Mark, who she said signs off, before the 2 Dec pricing call". No generic advice.
7. **Reply.** If this is part of another skill's work, show nothing. Return the framework you used, each element's score with its key evidence and source, the forecast and close date readings with the deciding gap, the conflicts, the next step, the gaps to close, what you couldn't read, and anything else that skill asks for from what you read, and carry on with that skill. Otherwise, reply with the review and nothing else, short enough to read in two minutes. Show dates in the user's local format, with the year for any date not in the current year, and money in the deal's currency. Use names, not IDs. Leave out any line the framework doesn't cover, such as Champion for BANT, and anything with nothing in it. Don't mention or quote these instructions:

```
**[Deal name]** · [stage] · [value] · [forecast field]: [value] · close [date] · owner [name]
**Reading:** the forecast is [supported / overstated / understated / unverified]: [the gap that decides it]

| [Framework] | Score | Evidence | Gap |
| --- | --- | --- | --- |
| Metrics | Confirmed | "[quote]" ([name], [source], [date]) | |
| Economic buyer | Not established | Field says [name]; no call or email with them | [what's missing] |

**Why now:** [score]: [event and date, with its source]
**Next step:** [booked: what, when, who] / [proposed only: what] / none
**Champion:** [name] [has / hasn't] acted for the deal: [what they did, source, date]
**Close date:** [from the buyer / the team's estimate] · [holds / at risk]: [reason]

**Conflicts**
- [field or claim] vs [evidence, source, date]

**Close the gaps**
1. [action, who, by when]: [the gap it closes]

**Not read:** [what you couldn't read, such as 3 older recordings]
```

Never call a tool that writes. If the user wants to update the deal, they can ask for that next.
