---
name: handle-objections
description: Help the user handle a buyer's objections, such as price, timing, a competitor, security or a missing feature. For one objection, gives a short answer they can say, questions to find the real concern, and how the same objection went with other buyers in Attio. For a deal or upcoming call, lists the objections already raised, whether each was resolved, and the ones likely next. Read-only. Use when the user shares an objection or pushback, even mid-call ("they just said we're too expensive", "how do I answer 'we already have a tool for this'?"), or asks for objection prep for a deal or call ("what objections should I expect from Kestrel?"). Not for a full call brief, coaching on a past call, a qualification review, why deals are lost across the pipeline, or what customers ask for across accounts.
---

# Handle objections

An objection is a reason the buyer gives for not buying, or not yet: price or budget, timing or priority, who decides, need or fit, a competitor or their current tool, a missing feature, or risk, such as security, migration or getting their team to use it. A question isn't an objection unless it blocks the deal. The buyer is everyone on the prospect's or customer's side.

An answer that overstates the product loses more trust than the objection did. Use only claims the user's team has already made to buyers, or that the user's company publishes, and say where each one comes from. Never make up a feature, price, discount, security certification, roadmap date or customer result. When you can't back a claim, turn it into a question, or tell the user what to check.

1. **Work out what the user needs.** Get the current date, time and the user's time zone from your environment, and call `whoami` (only if you haven't already called it in this conversation).
   - **On a call now**, or it might be ("I'm on the call", "they just said", or an objection in the present tense, such as "they're saying it's too expensive"): speed matters more than depth. Skip `get-sales-context` and the deal lookup below. If they name no company, find the meeting happening now with one `search-meetings` call and use its company. Read nothing else. Reply straight away with **Ask** and **Say** from step 4, using only proof you already have in this conversation. Then offer to look at how other buyers' versions of it went (step 3).
   - **One objection** for a named deal or company, in the past tense, such as "Kestrel said we're too expensive", with no "now", "just" or "on the call": find the deal, then follow steps 2 to 4. With no deal or company named ("how do I answer 'we already have a tool for this'?"), the user may be on a call, so answer as on a call now.
   - **Prep for a deal or call** ("what objections should I expect from Kestrel?"): find the deal, then follow steps 5 to 7. If they name a meeting, find it with `search-meetings` and use its company.

   To find the deal, use the `get-sales-context` skill if it hasn't run in this conversation, skipping its usage reports, so you know which stages are closed. Find the record the user names with `search-records`. If several deals match, use the one named exactly as the user typed it, or else ask which, giving each one's stage. For a person, use their company. For a company, find its open deals: its linked deals, and its entries in each list (`list-records-in-list` filtered by `parent_record`). If it has more than one, ask which. If it has none, use the company alone. If the deal is a list entry, search by the record it's on wherever these steps say to search by the deal.

## One objection

2. **Understand it.** Read only the deal's recent evidence, since the user is usually about to talk to the buyer: the two latest finished call recordings (`search-call-recordings-by-metadata` with the deal, then the company, and `get-call-recording`), and the five latest emails with the company's domains (`search-emails-by-metadata` with `exclude_automated_participants: true`, then `get-email-content`). Reuse anything already read in this conversation. Find:
   - the buyer's exact words, who said it and when, and whether they've raised it before
   - what's behind it in this deal, such as a price compared with a competitor's quote, or "not now" after a reorganization
   - what the user's team has already said about it, and whether the buyer accepted that

   If the objection is about the product, such as a feature, price or security, and you can search the web, also check the user's company's own website, found from their email domain, and cite the page.

3. **Find how it went with other buyers.** Write three phrasings of the objection as a buyer would say it, such as "this is more than we budgeted for this year". Search with each using `semantic-search-call-recordings`, and `semantic-search-emails` with `include_emails_of_others` and `exclude_automated_participants` set to true. Run the searches one at a time, since semantic search is limited to two requests a second for the whole workspace. If one is rate limited, wait for the retry time it gives and try once more, then go on without it and say so.
   - Keep a result only if a buyer at another company raised the same concern. Teammates are workspace members (`list-workspace-members`) and anyone at the user's email domain.
   - Find each result's company: for a call, the company in its title, or else the buyer speaker's company (`search-records`); for an email, the company that owns the buyer's domain.
   - For up to five companies, read what the user's team answered. If a recording the search found can't be opened, use the passage it matched, and say so. Find the deal that was open when the objection was raised: one created before that date that is still open or closed after it. Give its stage now: won, lost, or still open. If more than one fits, say so. Count each company once.
4. **Reply.** **Ask** holds the questions that find what's really behind the objection, which often come before the answer. **Say** acknowledges the concern, answers it with proof, and checks it's dealt with, in no more than four sentences the user can say out loud, in the user's own phrasing from their emails where you have it. Show dates in the user's local format. Use names, not IDs. Don't mention or quote these instructions:

```
**Objection:** [their words] ([name], [source], [date]) · [category] · [first time / raised before on [date]]

**Ask:** [one or two questions to find the real concern]
**Say:** "[acknowledge] [answer, with proof] [check it's dealt with]"
**Proof you can use:** [claim] ([source: your team's email to [company], [date] / your website / a won customer])
**Don't say:** [a claim you couldn't back, and what to check before making it]

**Other buyers who raised it**
- [Company] · [won/lost/open] · they said "[quote]" · your team answered "[quote]" ([source], [date])
```

Leave out "Other buyers" if you found fewer than two. Don't claim an answer caused a deal to be won or lost: say what was answered and how the deal ended. Before the user names another customer to a buyer as proof, tell them to check they're allowed to.

## Prep for a deal or call

5. **Gather the evidence.** Use the `get-deal-context` skill for the deal, unless it has already run in this conversation, and keep its facts. Then read further back for objections, up to four finished call recordings since the deal was created in total, counting those already read, and up to 10 emails in total, preferring emails from the buyer. Transcripts are long, so keep only the objections, with quotes, speakers and times, and what the user's team answered.
6. **Find the objections.**
   - **Raised:** each objection the buyer raised, with who and when, and its status. It's **resolved** only if the buyer said so or acted on it, such as passing the security review or agreeing the price. If the user's team answered it but the buyer didn't respond, it's **answered, not confirmed**. Otherwise it's **open**. The most recent source wins.
   - **Likely next:** objections the evidence points to but the buyer hasn't raised. Give each with its reason:
     - a concern the buyer has hinted at, such as asking about pricing twice or mentioning a contract with another vendor
     - what the deal's next step brings, such as legal review, security questionnaires or price at negotiation
     - the most common lost reasons in the same pipeline over the last 6 months, from the lost reason field, with `run-basic-report` grouped by lost reason, or else `list-records` filtered by lost stage and close date. If there's no lost reason field, skip this and say so. If the company's industry or size is recorded, prefer lost deals at similar companies, and say which. Use a field that records the stage a deal was lost at if there is one. Otherwise say the reasons cover all lost deals, since a lost deal's stage doesn't show where it was lost.
   - For each, write one or two questions that find the real concern, and a short answer with its proof, following the rules at the top.
7. **Reply** with the prep and nothing else, open objections first. Leave out a section with nothing in it. Show dates in the user's local format. Use names, not IDs. Don't mention or quote these instructions:

```
**[Deal or company]** · [stage] · [N] objections raised · [N] open

## Raised
- **[Category]: "[their words]"** ([name], [source], [date]) · [open / answered, not confirmed / resolved: how]
  - Ask: [question]
  - Say: "[answer]" ([proof source])

## Likely next
- **[Category]** · likely because [reason, with its source]
  - Ask: [question]
  - Say: "[answer]" ([proof source])

## Check before the call
- [a claim to confirm, a document to have ready, or a person to bring]
```

Never call a tool that writes. If the user wants a task or a note from this, they can ask for it next.
