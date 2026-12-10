# Reviewing a whole app for the App Store

Read this file when you review a whole app, or someone asks whether it's ready to submit.

Docs: `/share/publishing-to-the-app-store`, `/share/code-review`, `/share/shipping-updates`.

Attio reviews an app's code, listing, logos and images before it's published. `/share/code-review` lists what the code review looks for. Review every area the app uses, not only recent changes.

## Run the checks

Run the app's own `build` (`attio build`, which type-checks), `lint` (not `lint:fix`), `format:check` and any `typecheck` or `test` script. Any failing check is a `checks-fail` finding. If you couldn't run a check, say which and why, and don't report it as passed.

If `node_modules` is missing, ask before you install. For an app you didn't write, install with `--ignore-scripts`.

## Experimental and deprecated APIs

The code review rejects both, and lint doesn't catch every use:

- Search `src/` for `experimental_`.
- List APIs marked deprecated in the installed types (`grep -rn "@deprecated" node_modules/attio/dist/types`) and search `src/` for each name and prop. A deprecated prop on a component that isn't deprecated is easy to miss.
- Without the types, say you couldn't check for deprecated APIs.

Each use is a `deprecated-api` finding.

## Security and privacy

These are the code review's MUST rules. Check each across every file:

- Every `*.webhook.ts` handler, trigger and deferred `finish` verifies the request (`webhook-unverified`, `trigger-unverified`).
- No secret in client code, workspace settings or tracked files. Check `git ls-files` for `.env` files (`secret-in-client`).
- No personal data or secrets in any log line. Search for `console.` and the app's logger (`log-pii`, `log-secret`).
- Every vendor call is authenticated.
- Every form input is validated (`form-unvalidated`).
- Note what personal data the app sends to the vendor, so the listing can say so.

## Published ids and the SDK version

- If a version is already published, compare ids with it (git tags, the release commit, or ask). A renamed or removed id is `published-id-renamed`.
- If the installed `attio` package is older than the `latest` dist-tag on npm, report `sdk-outdated` and suggest the `upgrade-app-sdk-version` skill. If you can't reach npm, say you couldn't check.

## The listing

This review covers the code. For the listing, suggest the `review-app-listing` skill, or `write-app-listing` if there's none yet.
