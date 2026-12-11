---
name: design-app-ui
description: Builds Attio app UI with `attio/client`, including record, bulk and object actions, widgets, record tabs, pages, dialogs, forms, toasts, settings pages, GraphQL queries and charts. Use when code touches `extension.tsx`, `page.tsx`, `src/app/settings/`, `showDialog`, `useForm`, `useQuery` or an `attio/client` component.
user-invocable: false
---

# Design Attio app UI

Attio decides where `attio/client` components go and drops the ones a surface doesn't support, so UI that type-checks can still render nothing. The `build` skill covers planning surfaces and general rules for client code, and `build-workflow-blocks` covers configurators.

Each surface, hook and component has a docs page under `/sdk/`, such as `/sdk/extensions/record-widget` or `/sdk/components/card`. Read the reference for the part you're building:

| Building                                                              | Read                                                                   |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| An action, bulk action, dialog, toast, `confirm`, `alert` or link     | [references/actions-and-dialogs.md](references/actions-and-dialogs.md) |
| Workspace settings, or code that reads them                           | [references/settings.md](references/settings.md)                       |
| A chart                                                               | [references/charts.md](references/charts.md)                           |
| Any UI: picking a component, or checking whether a surface renders it | [references/components.md](references/components.md)                   |

## 1. What each surface shows

- **Actions** (`record-action`, `bulk-record-action`, `object-action`, `call-recording-*-text-action`) have no UI of their own. `onTrigger` shows a toast, opens a dialog or navigates.
- **A record widget renders `Widget.TextWidget` and nothing else.** Its children are `Widget.Title`, `Widget.Text.Primary`, `Widget.Text.Secondary` and `Widget.Decoration`. `Widget.Decoration` holds only `Badge` components, and lint rejects a `Badge` anywhere else. For more detail, give `Widget.TextWidget` an `onTrigger` that opens a dialog, or use a record tab. Admins add a widget to a record page manually through "Configure page".
- **Record tabs, pages and dialogs** render layout, tables, charts and `useForm` forms.
- **The settings page** renders only what `Settings.useForm` returns, plus a limited set of components inside its `Section` blocks.

## 2. Load data with Suspense

`useAsyncCache()` and `useQuery()` suspend. While a surface suspends with no boundary of your own, Attio shows:

- **Dialog:** A `LoadingState`.
- **Record widget:** `Widget.Loading`, matching the docs' `<React.Suspense fallback={<Widget.Loading />}>`.
- **Record tab, page or settings page:** A skeleton over the whole surface. Wrap slow sections in their own boundary so the rest renders immediately.
- **Action `onTrigger`:** Nothing. It isn't a React component, so await `runQuery()` or a server function instead of calling hooks.

Rules:

- **Keep suspending hooks out of components that hold state.** A boundary replaces its whole subtree when anything in it suspends, state included. In a multi-step dialog, keep the step state in a parent component with no suspending hooks and wrap each step in `<React.Suspense>`.
- **Use fixed `useAsyncCache` keys,** never text the member is still typing. For search-as-you-type, use a combobox options provider. If the vendor doesn't support searching a large list, load as many items as fit within ~20 seconds in a useful order and filter them in the provider.
- **`useQuery` calls in the same component run sequentially.** For parallel queries, call `runQuery()` inside one `useAsyncCache`.
- **Don't cache in a module-level `Map`,** which nothing invalidates. Use `useAsyncCache`, or `kv` with a TTL on the server.
- **Render failures, don't throw them.** Throwing an error closes a dialog without a message and replaces a tab or page with Attio's generic error state. Show a `Banner` that says what to do. If a widget has no data, say so explicitly (for example, "No open deals").

## 3. Tabs, pages and layout

- **A record tab's `id` is the last segment of its URL.** A built-in tab slug, such as `overview` or `notes`, fails the build (`/sdk/extensions/record-tab` lists them). Shipping a version without the tab removes it from every workspace, along with any layout position admins configured for it.
- **A page's folder name is its slug,** and pages don't nest. `variant: "centered"` suits reading and forms. The default `"full"` suits dashboards.
- **Lay out with `Grid`, `Card` and `Stack`.** Put a `Stack` inside each `Card`. Full-width content goes next to a `Grid`, not inside it. A card inside a card loses its border. Card titles truncate.
- **`EmptyState` must be the only thing a page, tab or dialog returns.** Anywhere else it renders nothing, with no error. Its children can only be `Button` components, and Attio renders every primary button after the first as secondary.

## 4. Forms

- **`useForm` works in dialogs, record tabs and pages,** never on the settings page. Define the schema outside the component.
- **Validate every input.** App Store review asks for it (`/share/code-review`). Validate in the schema (`Forms.string().url()`, `.min()`), across fields with `useForm`'s third argument, and again on the server. The third argument runs on every render, starting with the first, so a field without an initial value is `undefined` there even though its type says it isn't. Give every field an initial value, or check for `undefined`.
- **A `Form` holds exactly one `SubmitButton`,** outside any `Fieldset` or `InputGroup` (the `attio/form-submit-button` lint rule). In a dialog, Attio moves it to the footer.

## 5. GraphQL

- **Each query goes in a `.graphql` file.** `attio dev` and `attio build` write a `.graphql.d.ts` next to it, so run the build after you change a query.
- **Custom attributes come back as a union.** Select `__typename` with an inline fragment and narrow on it before you read the value. Any field can be `null`.

## 6. Match Attio's design language

App Store review (`/share/code-review`) asks for UI that handles loading and error states and is "consistent with Attio's design language".

- **Use the SDK component for each state:** the surface's loading state, `EmptyState` when there's no data yet (title what's missing and describe how to add it), a `Banner` for a problem the member can fix, and a toast for an action's result.
- **Labels:** follow the casing the app already uses. In a new app, use sentence case, as Attio's own UI does. Start action labels with a verb and keep them to a few words.
- **Link with `AttioLink` inside Attio** and `Link` to other sites.
- **Use named colors.** `StatusBadge` also accepts hex values, but named colors stay in Attio's palette.
- **Never use anything the types mark `@deprecated`.** Use an `experimental_` API only when it's clearly the best option, and tell the user first: it can change in any release, and App Store review rejects it.

Attio's lint rules catch invalid widget children, submit buttons and settings page components. Nothing else here fails the build, so give the user steps to verify the UI in Attio.
