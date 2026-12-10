# Listing rules

Read this file before you check a listing.

Docs: `/share/app-listings`, `/share/logos`, `/share/listing-images`.

Each rule has a level:

- **MUST** and **SHOULD** come from the docs pages above. Attio rejects a listing that breaks a MUST.
- **CONSOLE** is a limit the developer console enforces.
- **ACCURACY** means the listing must match what the app does.
- **SUGGESTION** isn't a rule and never changes the verdict.

## Developer account

The account name shows as "Built by" on the public page. Ask for it if the draft doesn't have it.

- MUST: the name doesn't contain "Attio" or impersonate another company.
- MUST: no "dev", "test" or other words not meant for the public.
- MUST: capitalized the way the company writes it.
- MUST: the account has a logo that passes the [logo rules](#logo).

## App name and slug

- MUST: the name doesn't contain "Attio".
- MUST: an app not made by the service's owner doesn't imply it's the official integration. Only Meta or Attio may call an app "WhatsApp".
- MUST: an official app uses the service's exact name and capitalization.
- MUST: an unofficial or utility app uses title case ("Stripe Syncer", not "Stripe syncer").
- SHOULD: the name is consistent with the developer account name.
- CONSOLE: 1 to 32 characters, using only letters, digits, spaces, `&`, `?` and `.`. So no hyphens, apostrophes, colons or plus signs.
- CONSOLE: the slug doesn't contain "attio".

## Tagline

- MUST: sentence case.
- MUST: says clearly what the app or the service does. One that only praises ("The smartest way to grow") fails.
- CONSOLE: 16 to 60 characters, and no period at the end.

## Category

- MUST: fits what the app does, not what the vendor sells in general. Similar apps on `https://attio.com/apps` show where it belongs.
- CONSOLE: one of Analytics, Automations, Billing, Calling, Communication, Customer support, Data and enrichment, E-mail sequencing, Forms and surveys, Product management, Storage.

## Text sections

The three Markdown fields are Overview, How it works and Configure. The public page shows each under its own heading, so the section's name isn't repeated inside it.

- MUST: each section is there and is 100 to 3,000 characters.
- MUST: in English, well written, with no typos.
- MUST: headings use the right hierarchy, and none ends with a colon.
- MUST: "records", "objects", "lists" and "people" are in lower case in running text.
- MUST: Overview clearly describes the app, the external service, or both.
- MUST: How it works explains the app's key features.
- MUST: Configure clearly explains the setup steps.

## Links

- CONSOLE: Website, Documentation, Terms and conditions, and Support contact are all filled in.
- MUST: every link uses HTTPS and returns status 200, including links inside the text sections. Say which ones you fetched.
- MUST: Website is the company's or product's home page.
- SHOULD: Documentation is the page about the Attio app, or the closest page there is.
- MUST: Support contact is a valid email address.
- MUST: Terms and conditions links to a terms of service page.

An app that uses Attio's OAuth also has an OAuth entry point URL. For other apps these are n/a:

- MUST: it's valid and returns status 200.
- MUST: it's the closest place to start connecting to Attio, not a home page or sign-up page.
- MUST: the flow handles authentication errors. This can't be checked from the listing. Put it under "not checked" and suggest denying access on the consent screen to see what happens.

## Scopes, terms and data

Scopes are set in the console, so ask for the list.

- MUST: the app requests the smallest set of Attio scopes it needs, and each is justified by something the app does. With the code, map each scope to the REST or GraphQL call that needs it. A write scope with no code that writes fails.
- MUST: the app does what its own terms and privacy policy say, and doesn't break the terms of the services it connects to. Usually "not checked", unless the draft or code shows a clear conflict.

## Submission video

The video isn't part of the listing. Ask whether there is one.

- MUST: a first submission includes a video walkthrough.
- MUST: it's a screen recording of installing, connecting or configuring, and every core feature.
- MUST: it shows the Attio integration, not a general product demo or marketing video.

## Logo

Check these only with the image file. Look at it, and read its size and format with a tool (`file`, `sips -g pixelWidth -g pixelHeight` on macOS, or `identify`).

- MUST: PNG with no transparency, square, at least 560 by 560 pixels.
- MUST: no rounded corners (Attio rounds them), and clear space around the edges (Attio adds an inset outline).
- MUST: not pixelated, distorted or awkwardly cropped.
- SUGGESTION (the docs' tips): recognizable at 14 by 14 pixels, where it appears on action buttons, and on light and dark backgrounds.

## Gallery images

Check these only with the images.

- MUST: 3 to 7 images. The console won't publish with fewer than 3.
- MUST: each is 2960 by 1848 pixels, PNG or JPEG, with no transparency and no rounded corners.
- MUST: each shows a different feature or view.
- MUST: each shows the app inside Attio, not the vendor's product on its own.
- MUST: designed, marketing-quality images. A raw screenshot (a full window with no framing or background) is rejected.
- MUST: not cropped awkwardly, distorted or pixelated.
- ACCURACY: each shows a feature the app has.

## Listing against the code

These need the app's code, or the developer's description of it.

- ACCURACY: every feature the listing describes exists in the app, or the developer confirms it's on the vendor's side.
- ACCURACY: every claim is backed by the app or the developer. "AI-powered" for an app with no AI fails.
- ACCURACY: Configure matches the connections (user or workspace, OAuth or API key) and the workspace settings, and states what the user needs first: a vendor account or plan, or a workflow they must build to use a step block.
- ACCURACY: anything the listing says about data access matches the scopes and the code. "Read-only" for an app that writes records fails.

## Suggestions

- Leave out vague buzzwords a user can't verify, such as "powerful", "seamless" and "best-in-class".
- Name each feature using its on-screen labels (an extension's `label`, a block's or page's `title`), and leave out internal details such as file names and ids.
- Write Configure as numbered steps, and say which ones need a workspace admin: installing the app, adding a workspace connection and editing workspace settings.
- Say what the app sends to the vendor, when that includes people's data.
