# Workspace settings

Read this file when you change `src/app/settings/`, or code that reads or writes a setting.

Docs: `/sdk/settings/overview`, `/sdk/settings/define-workspace-schema`, `/sdk/settings/define-workspace-page`, `/sdk/settings/use-form`, `/sdk/settings/use-settings`, `/sdk/settings/get-settings`, `/sdk/settings/set-settings`, `/sdk/guides/adding-workspace-settings`, `/sdk/components/workspace-settings/form`.

## The schema

- **Only admins can edit settings, but every member can see them,** so a setting never holds a secret.
- `src/app/settings/schema.ts` imports `Settings` from `attio`, not `attio/client` or `attio/server`, because both sides load it.
- A setting is a string, a number or a boolean. Store a choice from a list as a string.
- Setting keys are published ids. Renaming one loses every workspace's saved value.

## The page

```tsx
export default Settings.defineWorkspacePage(schema, () => {
  const { Form, Section, Combobox, Toggle } = Settings.useForm(schema);

  return (
    <Form>
      <Section title="Sync" description="Choose what Example sends to Attio.">
        <Toggle label="Sync new contacts" name="sync_contacts" />
        <Combobox label="Default pipeline" name="default_pipeline" options={pipelineOptions} />
      </Section>
    </Form>
  );
});
```

- **Attio doesn't render `useForm` inputs, `Button`, `EmptyState` or `LoadingState` from `attio/client` on a settings page,** at any depth. For an extra action, such as `navigate(Destinations.appPage(...))`, use the `Button` from `Settings.useForm`.
- **The `attio/settings-page-components` lint rule only checks JSX inside the render callback.** Check any imported components manually.
- **Every child of `Form` is a `Section`.** Other `attio/client` components, such as `Table`, `Banner` or `TextBlock`, go inside a `Section`. Buttons in a `Table.Cell` are dropped on this page.
- **Fields save themselves:** text and number inputs on blur, the rest on change. There's no `onSubmit` or `SubmitButton`.
- **Validation uses input props,** such as `minLength`, `maxLength` and `url` on `TextInput`, and `min` and `max` on `NumberInput`. The schema itself has no validation rules.
- **Loading:** The whole page shows a skeleton while anything on it suspends. To load one section on its own, wrap it in `<React.Suspense>` with a fallback other than `LoadingState`, such as a `TextBlock`.
- **The page is read-only for non-admins.**

## Reading and writing settings

- **Every value is `null` until it's set.** Handle `null` wherever you read a setting, for example by prompting the member to finish setup with a link to `Destinations.appSettings()`.
- **React components** read with `Settings.useSettings(schema)`, which updates when an admin changes a setting.
- **Action handlers and server code** use `Settings.getSettings(schema, key?)` and `Settings.setSettings(schema, key, value)`, from `attio/client` or `attio/server`. Pass `null` to clear a value.
- **The older settings APIs are marked `@deprecated` in the types,** and an app can't mix the old and new settings APIs.
