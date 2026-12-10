---
name: review-app-listing
description: Reviews an Attio App Store listing before it's submitted. Checks the name, tagline, category, text sections, links, logo and images against Attio's listing rules and the app's code, and reports fails with replacement text and a verdict. Use when asked to check or review an app listing, tagline or listing images.
---

# Review an App Store listing

This skill checks a listing's text and images. For the app's code, use the `review-app` skill. It never changes or submits anything in the developer console.

## 1. Gather the inputs

- **The draft:** pasted, in a file, or published at `https://attio.com/apps/<slug>`. A missing field is a result, not a reason to stop.
- **The app's code** and README, if you have them.
- **The images,** if you have them. Look at each one.
- **What only the console shows:** the Attio scopes, and each connection's type (user or workspace, OAuth or API key). Ask for them. Don't guess them from the code.

Ask for what's missing in one message, then review what you have without waiting.

## 2. Check each field

Read [references/rules.md](references/rules.md), then the current docs pages `/share/app-listings`, `/share/logos` and `/share/listing-images` (`https://docs.attio.com/<path>.md`, or the `attio-docs` MCP server). The docs win over the rules file. If you can't reach them, say so.

Give each rule a result: pass, fail, n/a or not checked.

- **Count characters with a tool,** not by eye.
- **For each failure, quote the original text and provide replacement copy** ready to paste. The replacement passes every rule itself (count it again) and adds no claim the draft or the code doesn't support. Where it needs a fact you don't have, write a placeholder such as `[support email]`.
- **Never pass what you didn't check.** Images you haven't seen and links you couldn't fetch are "not checked".

## 3. Check the listing against the code

A listing can read well and describe an app that doesn't exist. With the code open:

1. **List the surfaces:** each `extension.tsx` (its `type` and `label`), page (`title`), `block.ts` (`title`, `type`, whether it's `deprecated`), the settings schema, and each connection getter call.
2. **Match claims to surfaces.** A feature in the listing with no surface fails. Quote it and suggest removing it, or ask whether it lives in the vendor's product.
3. **Match surfaces to claims.** A main surface that How it works never mentions fails, unless it's deprecated or hidden on purpose.
4. **Check Configure** against the connections, the settings and anything the code needs first, such as a vendor plan.
5. **Check data access.** Compare what the app reads and writes in Attio (GraphQL queries, REST calls with `ATTIO_API_TOKEN`) and what it sends to the vendor with the scopes and with what the listing says.

Without the code, check what you can from the README or the developer's description. The rest is "not checked".

## 4. Report

One line on what you had (draft, code, images, scopes). Then:

1. **Failures** (MUST, CONSOLE and ACCURACY first, then SHOULD):

   ```
   Tagline (CONSOLE): 71 characters; the limit is 60.
   Now: "The powerful, seamless way to sync your Acme invoices with Attio records"
   Replace with: "Create and track Acme invoices from Attio" (41 characters)
   ```

2. **Suggestions:** in the same format. Say they're optional.
3. **Passed:** the fields that passed, on one line.
4. **Not checked:** each rule, and what would settle it (a file, an image, an answer, a URL).
5. **Verdict:** on its own line:
   - **Not ready:** any MUST, CONSOLE or ACCURACY failure. Say how many.
   - **Can't tell yet:** none of those, but a MUST rule isn't checked. Say what's needed.
   - **Ready to submit:** otherwise.

If a text section has failures, offer a full rewrite with all fixes applied.
