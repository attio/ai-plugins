---
name: build-workflow-blocks
description: Builds Attio workflow trigger and step blocks with `block.ts`, `configurator.tsx`, `execute.ts`, `finish.ts`, `activate.ts`, `trigger.ts`, `deactivate.ts`, outcomes, `ErrorOutcome`, options providers, config schemas and deferred steps. Use when code touches `src/app/blocks/` or a user wants a workflow trigger or step.
user-invocable: false
---

# Build workflow blocks

Other skills own their parts: `write-api-client` (vendor calls), `handle-webhooks-and-events` (verifying requests, `.webhook.ts`, `kv`), `add-app-logging`, and `build` (runtimes, user-facing error text, checks).

## 1. Read first

For a block API the app doesn't already use, read its docs page and the types in `node_modules/attio/dist/types/{root,client,server,shared}/workflow/`.

Docs: `/sdk/workflows/` (`file-structure`, `block-lifecycle`, `define-workflow-block`, `config-schema`, `configurator`, `outcome-schema`, `error-handling`, `define-workflow-block-{execute,resume-callback,activate,on-trigger-callback,deactivate}`) and `/guides/building-workflow-blocks`, which has a worked example of each block type.

## 2. Folders and `block.ts`

- **Every entry in `src/app/blocks/` is a folder with a `block.ts`,** named after the block's `id`. A loose file or a folder without one fails the build, so shared code lives elsewhere or in a subfolder of one block.
- **`id` and `type` are string literals,** because the CLI reads them without running the file. **`block.ts` imports only from `attio`,** because the editor and the server both load it.
- **Always add `configurator.tsx`.** The build accepts a block without one, but because outcomes are declared in `configurator.tsx`, no downstream steps could follow the block.
- **Published blocks are a contract.** Saved workflows store the block `id`, config keys, `stringEnum` values, outcome ids and outcome schema keys. Renaming or removing any of them, or narrowing an enum, breaks existing workflows. Keep the old name working, or add a new block and mark the old one `deprecated: {replacedBy: "new-id"}`.
- **Config nodes have no `min`, `max` or format rules.** Use `stringEnum` for fixed choices, and check ranges and formats in the handler.
- Config and outcome schema keys become variable names in the editor. Match the app's casing. The docs use snake_case.

## 3. Configurators

- **Render every `Outcome` and `ErrorOutcome` unconditionally** at the top level of the render callback: not inside a component that loads data, and not behind `watch` or any other condition. The editor reads outcomes from what renders on every pass. An outcome that disappears, even briefly, drops its branch and breaks variables used by downstream steps.
- **Don't add your own `<Suspense>`.** The SDK's boundary tells the editor the block is still loading. Yours hides that, so the editor reads the block before the data arrives.
- **Load dropdown choices with an options provider** so the block renders immediately. If loading fails, show one toast and fall back to an empty list. Don't throw (the editor replaces the block with an error) and don't leave it loading.
- Pass the block, not its config schema, to `Workflows.useConfigurator(workflowBlock)`. The schema form is deprecated.

Read [references/configurators.md](references/configurators.md) before you write an options provider, load data, or show inputs based on other inputs.

```tsx
export default Workflows.defineConfigurator(block, (workflowBlock) => {
  const { ComboboxInput, TextInput, Outcome, ErrorOutcome } = Workflows.useConfigurator(workflowBlock);
  return (
    <>
      <ComboboxInput name="project_id" label="Project" options={projectOptions} />
      <TextInput name="title" label="Ticket title" />
      <Outcome id="created" label="Ticket created" schema={{ ticket_id: Workflows.OutcomeSchema.string() }} />
      <Outcome id="project_not_found" label="Project not found" schema={null} />
      <ErrorOutcome id="rate_limited" label="Example rate limit reached" schema={null} />
    </>
  );
});
```

## 4. Outcomes and errors

Each path through `execute` or `finish` returns one of:

- `{type: "outcome", id, data}`: a result the author may branch on, including "not found".
- `{type: "error", id, errorMessage, data}` with a matching `ErrorOutcome`: a failure some authors want on its own branch.
- `{type: "error", errorMessage}`: any other failure. Add `retryable: true` only when a repeat is safe.
- `{type: "exit"}`: stop the run without a failure.

- **Return errors, don't throw.** Throwing an error fails the run with "The app encountered an unexpected error" and isn't retried. `errorMessage` is shown to the member (`build` covers the text).
- **`data` must match the declared schema.** The types don't connect a handler's `data` to the configurator, so TypeScript won't catch a wrong key or type. Test each outcome's `data`.
- **Outcome ids are snake_case** (the types ask for it), unique across `Outcome` and `ErrorOutcome`, and never `catchall_error`, which is reserved. The editor ignores a duplicate without an error.
- **A retry runs `execute` again from the start.** Attio makes up to 3 attempts in total, so a retried step can repeat a vendor call.

Read [references/outcomes-and-errors.md](references/outcomes-and-errors.md) for classified errors, retries, building `data` values such as dates and email addresses, and an outcome whose fields come from loaded data, such as a form's questions.

## 5. Step blocks

- **Attio fails the step before `execute` runs when a required field resolves to nothing,** such as a variable with no value. In `execute`, check only what the schema can't: ranges, formats, optional fields and values the vendor rejects. Return an outcome or an error that says which field to fix.
- **A handler that times out fails the run and isn't retried.** Don't poll in `execute`.
- **For longer work, defer.** Send `metadata.finishCallbackUrl` to the vendor inside `execute`, then return `{type: "defer"}`. There is no timeout. `finish.ts` runs for each request to that URL, and returns `{type: "no-op"}` to keep waiting. Read [references/deferred-steps.md](references/deferred-steps.md) first.

## 6. Trigger blocks

`activate` registers `metadata.triggerCallbackUrl` with the vendor when a workflow is turned on. `trigger` runs for each request to that URL. `deactivate` removes the registration when the workflow is turned off or replaced by a new version, or the app is uninstalled.

Read [references/trigger-blocks.md](references/trigger-blocks.md) before you write or change any trigger handler, and when the vendor allows only one webhook URL per account. The rules that surprise people:

- **`trigger` can't return an error or choose the response.** It starts a run or returns `{type: "no-op"}`, and Attio responds to the vendor with `200` either way.
- **If `activate` returns an error, `deactivate` never runs,** so undo anything it created first.
- **`deactivate` doesn't get the callback URL.** Store what it needs under `metadata.uniqueActivationId`. A returned error is never retried; throwing an error is retried up to 5 times in total.

## 7. Before you finish

Check that every `id` a handler returns has a matching `Outcome` or `ErrorOutcome`, and that no published id, config key, enum value or outcome id was renamed or removed. Then run the checks in the `build` skill.
