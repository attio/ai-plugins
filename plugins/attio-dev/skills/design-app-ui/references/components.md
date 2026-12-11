# Components

Read this file when choosing an `attio/client` component or checking whether a component is supported on a surface.

## Where to find them

The installed SDK defines every component and its props: `node_modules/attio/dist/types/client/index.d.ts` lists the exports, and the adjacent `components/` folder has one file per component with JSDoc. Docs: `/sdk/components/<name>`, `/sdk/forms/use-form`, `/sdk/settings/use-form`.

Ignore any component, prop or variant marked `@deprecated` in the types. Use an `experimental_` API only when it's clearly the best option, and tell the user first: it can change in any release, and App Store review rejects it.

## What each surface renders

Rendering a component on an unsupported surface outputs nothing (or only its text), and the build doesn't catch most of these cases.

- **Record widget:** `Widget.TextWidget` and its children, or `Widget.Loading`. Anything else triggers the widget's error state.
- **Record tab or page:** Any `attio/client` component, plus `useForm` forms.
- **Dialog:** The same as tabs and pages, plus `DialogList` (which only works in dialogs). `Button` components move to the footer, except inside a `Table.Cell`.
- **Settings page:** Components returned by `Settings.useForm`. Other components go inside a `Section`, except `EmptyState`, `LoadingState`, `Button` and `useForm` inputs. The `Button` from `Settings.useForm` is for extra actions, not saving. See [settings.md](settings.md) for the full rules.
- **Configurator:** Only the components from `Workflows.useConfigurator` (`build-workflow-blocks`).

## Not in the types

- **`EmptyState`** must be the only element returned by a tab, page or dialog.
- **`Table.Cell`** holds either text (with optional links) or only badges, avatars or buttons. On a settings page, buttons inside cells are dropped.
- **`Image`** requires an absolute `https://` URL.
- **`Json`** is for debugging only.
- **Charts:** See [charts.md](charts.md).
