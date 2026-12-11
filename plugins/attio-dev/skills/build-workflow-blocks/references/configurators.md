# Configurators

Read this file before you write an options provider, load data in a configurator, or show inputs based on other inputs.

Docs: `/sdk/workflows/configurator`, `/sdk/components/forms/combobox`, `/sdk/data-fetching/use-async-cache`, `/sdk/server/server-functions`, `/sdk/notifications/show-toast`.

## Options providers

Use an options provider for any dropdown whose choices come from the vendor, so the member picks from a list instead of pasting an id. `search` and `getOption` both call server functions, because the configurator can't call `fetch`.

- **Large or unbounded list:** `search` sends the query to a server function that asks the vendor to filter.
- **Large list the vendor can't filter:** Load it once with `useAsyncCache` under a fixed key and filter it in `search`. Have the server function paginate for up to ~20 seconds (including the final request) in the most useful order the vendor offers (such as recently used or alphabetical), then return what it has. A partial list is better than a dropdown that times out (`write-api-client`).
- **Small list:** Load it once with `useAsyncCache` and filter it in `search`, or pass the options as a static array.
- **`getOption(value)` must resolve a saved value that isn't in any search result,** such as an archived project or one past the first page. Look it up by id in one cheap call, and return `undefined` when the vendor no longer has it.
- A combobox value is always a string. If the vendor's ids are numbers, convert them in the handler.

## Loading other data

Use `useAsyncCache` for data that isn't a list of choices, such as the fields of a selected form.

- A fixed cache key, or one built from a completed choice such as the selected form's id, is fine. A key built from text the member is still typing reloads on every key press.
- Loaded data never decides whether an outcome renders. It may shape an outcome's `schema` ([outcomes-and-errors.md](outcomes-and-errors.md)).

## When a load fails

- For `useAsyncCache` failures, show one error toast inside a `useEffect` keyed on the failure so it doesn't repeat on every render. For async options providers (`search` / `getOption`), call `showToast` directly when a fetch fails, deduplicating so you don't spam toasts on every keystroke. If several dropdowns load from the same vendor, show one toast for all of them.
- Fall back to an empty list or a plain input, so the member can still save the block.

## Inputs that depend on other inputs

`watch(name)` returns `undefined` (not filled in), `{type: "static", value}`, or `{type: "dynamic"}` (a variable from an earlier step, unknown in the editor).

- On a trigger block, `watch` never returns `dynamic`, because trigger config can't contain variables.
- When a value is dynamic, show every dependent input, or hide the ones that need a known value. Don't guess the value.
- When the editor must know a value, such as the form whose fields you render next, set `disableVariables` on that input.

## Fields keyed at runtime

When you need one value per dynamic item chosen in the editor (for example, one value per field of a selected form), use `Workflows.ConfigSchema.record(node)`. Its config value is an object keyed by strings. Check the input `name` paths against the installed types. For a list of the same kind of value, use `ConfigSchema.array(node)` with a `CollectionInput`.
