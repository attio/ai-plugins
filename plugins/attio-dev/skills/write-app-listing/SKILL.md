---
name: write-app-listing
description: Writes the App Store listing for an Attio app from its code, README and the developer's answers. Drafts the tagline, category, Overview, How it works, Configure, links and a gallery image brief to paste into the developer console. Use when asked to write or update an App Store listing, listing copy or tagline.
---

# Write an App Store listing

This skill drafts each listing field for the developer to paste into the developer console (`https://build.attio.com`). It never saves, submits or publishes anything. A private app shared by invite needs no listing.

Every feature, number, link, scope and prerequisite in the draft has a source: a file in the app or an answer from the developer. Attio's review checks the listing against the app.

## 1. Load the rules

Load the `review-app-listing` skill and read its rules file. It has each field's limits and Attio's listing rules. Write the draft to pass them.

## 2. Collect the facts

Note each fact with where you found it.

1. **The code.** List every user-facing surface using its on-screen labels: an extension's `label`, a page's or block's `title`, and the labels on the settings page. Leave out blocks marked `deprecated`, which users can't add to new workflows. Note each connection getter call, what the app reads and writes in Attio (GraphQL queries, REST calls with `ATTIO_API_TOKEN`), and what it sends to the vendor.
2. **The README:** setup steps, prerequisites and limits.
3. **An existing app plan,** in the chat or a file (for example from planning with `build-app`). It has a category, candidate taglines and "How it works" notes. A plan says what was meant to be built, so check each feature against the code.
4. **The live listing,** if the app is published at `https://attio.com/apps/<slug>`. Keep what's still true.

An app built on Attio's REST API and OAuth has no `src/app/`. Its facts come from the developer.

## 3. Ask what the code can't tell you

Ask in one message, and skip what the sources already answer:

- **The Attio scopes,** and each connection's type (user or workspace, OAuth or API key). These are set in the console.
- **The links:** website, documentation page for the Attio app, terms of service, and support email.
- **Prerequisites:** a vendor account or plan, or admin rights in the vendor's product.
- **The developer account name,** and whether the app is the vendor's official integration. That determines how the app may be named.

Until the developer answers, write a visible placeholder such as `[support email]` and keep going.

## 4. Write the fields

- **Name:** usually set already. Check it against the rules rather than rewriting it.
- **Tagline:** what the app does for an Attio user. Offer two or three, each with its character count.
- **Category:** choose based on what the app does in Attio, not what the vendor sells in general.
- **Overview:** what the vendor's product is, for someone who's never used it (from the vendor's own site, cited), then what the app adds to Attio.
- **How it works:** one subsection per surface, under its on-screen name. Say where the user finds it and what happens when they use it.
- **Configure:** numbered steps, with anything needed first above them. Say who does each step: only workspace admins install apps, add workspace connections and edit workspace settings, and each member connects their own user connection. For a step block, say how to add it to a workflow. End with what the app reads and changes in Attio and what it sends to the vendor.
- **Links:** include only the links the developer provided.
- **Gallery image brief:** 3 or more image briefs for the developer's designer, each covering a different feature inside Attio—specify the surface, the screen with realistic sample data and the source file. The specs and Figma templates are in `/share/listing-images`.

Describe what a user sees using the app's on-screen labels—no file names, internal ids or claims a user can't verify. Count each field's characters with a tool. [references/example.md](references/example.md) shows a finished draft: read it before your first listing.

## 5. Show the draft

- **Each field in its own code block,** with its character count and limit in the heading. Text sections go in a `markdown` block.
- **Sources under each field,** outside the code block: the file, or "developer, answer 2".
- **Open items** at the end: every placeholder, every fact you couldn't confirm, and anything in the plan, README or old listing that the code doesn't support, which you left out.

## 6. Check the draft

Run the `review-app-listing` skill's review on the draft, with the code. Fix any failures you can resolve from your sources, then show the corrected fields and the updated verdict. List anything that requires the developer (such as missing links or images) under open items.
