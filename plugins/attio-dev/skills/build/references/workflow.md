# Create, develop and ship an app

Read this file when you create an app, work on an app with the deprecated layout, or ship a version.

Docs: `/sdk/guides/creating-an-app`, `/sdk/guides/folder-structure-migration`, `/sdk/guides/debugging-your-app`, `/share/shipping-updates`, `/share/private-invites`.

## New app

1. If the project doesn't exist yet, or it's only an older template's example, ask the user to run `npm create attio@latest <app-slug>` in their terminal, in a new folder. An app slug that already exists is reused, not created again. Without `@latest`, npm may use an old cached template. If `<app-slug>` doesn't exist yet, the CLI prompts interactively to pick a developer account, name the app and create it (a developer account must exist first at `https://build.attio.com`).
2. Install dependencies with `npm install`, or the package manager the user chose.
3. Rename or delete the template's example extension.

Connections and their OAuth scopes, production environment variables and the listing exist only in the developer console. Tell the user exactly what to set there.

## Deprecated layout

Older apps register entry points in `src/app.ts` and settings in `src/app.settings.ts`.

- Make the change in the app's current layout. Don't migrate as a side effect, and never define settings in both layouts.
- Migrating is its own step: `attio migrate folder-structure`. It shows a plan before it changes anything, and needs a clean git working tree.

## Develop

- `npm run dev` (`attio dev`) asks for a workspace and pushes changes to it live, along with `.env` and `.env.local`. Those changes remain after `attio dev` stops, so use a development workspace rather than the team's real one.
- Don't edit or commit generated files (`*.graphql.d.ts`, `.attio/register.d.ts`), or commit `.env` files.
- Server logs stream with `npm run attio logs`. Client logs are in the browser console.

## Ship

Run `attio version create` only when the user asks to release. First run the app's checks, and compare published ids with the last released version (`build` lists them).

Then tell the user what happens next:

- **Private app (shared by invite):** every workspace moves to the new version immediately, so renaming an id breaks all installs at once.
- **App Store app:** the new version stays private until the user clicks Publish on the Versions tab in the developer console, which submits it for review.
- **New scopes:** an admin in each workspace must approve them. Until then, that workspace keeps the previous version.

For an App Store submission, run `review-code` over the whole app first.
