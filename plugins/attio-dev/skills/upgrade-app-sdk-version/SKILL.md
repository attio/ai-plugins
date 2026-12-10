---
name: upgrade-app-sdk-version
description: Upgrades an Attio app to a newer version of the `attio` package. Installs the new version, reads its changelog, fixes the build, and replaces deprecated APIs. Use when asked to upgrade, update or bump `attio` or the App SDK, or when a fix or API needs a newer SDK version.
---

# Upgrade the attio package

The `attio` package holds the SDK's types, the CLI and Attio's lint rules. App code runs on Attio's runtime, which is the same for every app, so an upgrade changes what type-checks, builds and lints. It reaches workspaces only when the user ships a new app version, which is their call.

From 1.0.0, `attio` follows semantic versioning: minor and patch releases break only APIs marked experimental or deprecated.

## 1. Read the versions

- **Installed:** `node_modules/attio/package.json`, and the range in the app's `package.json`. Apps made from the template depend on `"attio": "latest"`, which floats to the newest version on every fresh install, including a new major. Installing a specific version replaces it with a caret range such as `^1.x.y`—let the user know.
- **Target:** the version the user asked for, or else the version on the `latest` dist-tag. Never another tag, such as `alpha`, unless the user asks.
- **A new major can break the app,** and so can moving from a `0.0.1-experimental.<date>` build to 1.x. After installing it, list what its changelog breaks in this app before you change any code. If the user named that version themselves and nothing breaks, go ahead. Otherwise show the list and wait for them to agree. If they don't, revert the install.
- **Keep the upgrade on its own:** no feature work, other dependency upgrades or folder-structure migration in the same change. If the git tree has uncommitted changes, ask first.

## 2. Install and read the changelog

1. Install the exact target with the package manager the app's lockfile belongs to. Leave other dependencies alone.
2. Read the entries in `node_modules/attio/CHANGELOG.md` after the previously installed version, up to the target. For each API an entry names, search `src/` to see whether the app uses it.

## 3. Build and fix

1. Run `build` (`attio build`), then `lint`. A new version can tighten Attio's lint rules.
2. Fix each error from its changelog entry and the new types. The build rewrites `.attio/register.d.ts` and `*.graphql.d.ts`, so never edit them.

Changelog entries about the template, such as its ESLint setup, apply to new apps only. Don't port them unless asked.

## 4. Replace deprecated APIs

1. Search `node_modules/attio/dist/types/` for `@deprecated`, then `src/` for each name.
2. Replace each with what its JSDoc names. Keep every published id, config key and outcome id unchanged.
3. Keep the app's `experimental_` APIs. Someone chose them on purpose. Replace one only when the target version graduates it to stable (either without the `experimental_` prefix or with a stable replacement named in its JSDoc or changelog).

## 5. The deprecated `app.ts` layout

An app with `src/app.ts` or `src/app.settings.ts` uses the deprecated layout, the source of most deprecations in an older app. Don't rewrite it by hand: the CLI migrates it (`/sdk/guides/folder-structure-migration`).

- **Only if the user agrees, as its own change** after the upgrade is committed. The command refuses to run on a dirty git tree.
- **Show the plan first:** run the app's `attio` CLI with `migrate folder-structure --dry-run`. Without `--dry-run` it asks before it writes, and `--yes` skips that prompt.
- **If it reports blockers,** show them and stop. Each names the file and symbol to fix.
- **Afterwards,** settings calls outside the settings page still use the legacy API, and the plan lists them. Update them to `Settings.getSettings` and `Settings.setSettings` manually, then rebuild.

## 6. Validate and report

Run the app's checks as the `build-app` skill describes. Then ask the user to run the app's `dev` script in a development workspace and test each surface affected by the changelog.

Report the versions and any change to the range in `package.json`, what you changed for each changelog entry, any deprecated API left in place and why, the experimental APIs the app still uses, and what's left: the layout migration, and shipping a new app version.
