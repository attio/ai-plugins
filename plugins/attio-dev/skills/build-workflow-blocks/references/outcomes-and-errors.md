# Outcomes and errors

Read this file when you add or change an outcome, an error a handler returns, or a retry, or when an outcome's fields depend on data loaded in the configurator.

Docs: `/sdk/workflows/outcome-schema`, `/sdk/workflows/error-handling`, `/sdk/workflows/configurator`, `/sdk/workflows/block-lifecycle`, `/sdk/workflows/define-workflow-block-execute`, `/sdk/data-fetching/use-async-cache`.

## Outcome or error

- **An expected result is an outcome,** even when it isn't a success: "not found", "already exists", "nothing to update". The workflow author can wire a branch to it without enabling error handling.
- **A failure the author can route around is a classified error,** such as a rate limit or a missing recipient: an `ErrorOutcome` in the configurator, and an error with the same `id` from the handler. Rendering an `ErrorOutcome` only lists the error in the author's error-handling dropdown. It adds no branch until the author picks it.
- **`{type: "exit"}` stops the run without showing a failure,** so use it only when stopping cleanly is the intended result (such as a record the block was told to skip).

After the final attempt, an error fails the run unless the author enabled "Continue on error", in which case the run follows the branch for that `id` (if handled) or the catch-all branch otherwise.

## Retries

- `retryable: true` asks Attio to run `execute` again, up to 3 attempts in total.
- Set it only when a repeat can't do the work twice: the vendor refused the request (a rate limit, or a `503` before it did anything), or the call is an upsert or checks for an earlier result first (`write-api-client`).
- Attio never retries thrown errors, timeouts or values that don't match the handler's return type.

## Building `data`

`data` is an object whose keys and value types match the outcome's `schema`, or `null` when the schema is `null`.

- Strings, numbers, booleans and `stringEnum` values are plain values. A `timestamp()` is a `Date`.
- Other values are built with `Workflows.OutcomeValue` from `attio/server`, such as `OutcomeValue.date({value: "2026-12-08"})`, `OutcomeValue.currency({value, code})` or `OutcomeValue.attioRecord({recordId, object})`. A plain object with the same fields doesn't type-check. `OutcomeValue.emailAddress(raw)` returns `null` for an invalid address.
- For a value the vendor may leave out, mark the schema node `.optional()` and leave the key `undefined`. Don't send an empty string or `0` in its place.
- Schema keys become variable names. Add `.title("Readable name")` when the key doesn't read well.
- `richText()` exists in the config schema but not in the outcome schema.
- Map a vendor enum value you don't know to an explicit `unknown` value and log it.
- If the vendor stores a date-only value as a timestamp, send midday UTC—midnight UTC displays as the previous day in timezones west of UTC.

## A schema built from loaded data

`schema` is an ordinary prop, so its fields can come from data the configurator loads, such as one field per question of the form the author picked. The docs recommend outcomes that don't depend on loaded data, so do this only when fixed fields can't describe the result.

- **Only `schema` changes.** The `Outcome` and its `id` still render every time.
- **Load with `useAsyncCache` in the render callback.** The block suspends and the editor reads its outcomes once loading finishes, so it never sees a half-built schema.
- **The load never throws.** The server function returns a failure as data, and the configurator falls back to the fixed fields.
- **Set `disableVariables` on the input the schema depends on.** A variable has no value in the editor.
- **Build each key from the vendor's stable field id,** and put the label in `.title()`. Downstream steps refer to the key, so a key built from a label breaks them when someone renames the question.
- **The handler builds `data` with the same key function,** kept in a file that imports neither `attio/client` nor `attio/server`. Mark the loaded fields `.optional()`, since any field may be missing at runtime.
- `OutcomeSchema` has `struct` and `array` but no `record`, so each field is its own key.

```tsx
export default Workflows.defineConfigurator(block, (workflowBlock) => {
  const { ComboboxInput, Outcome, watch } = Workflows.useConfigurator(workflowBlock);
  const form = watch("form_id");
  // loadFormFields returns [] for null, and null when Example can't be reached.
  const { values } = useAsyncCache({ fields: [loadFormFields, form?.type === "static" ? form.value : null] });
  const answers = Object.fromEntries(
    (values.fields ?? []).map((field) => [
      answerKey(field.id),
      Workflows.OutcomeSchema.string().title(field.label).optional(),
    ]),
  );
  return (
    <>
      <ComboboxInput name="form_id" label="Form" options={formOptions} disableVariables />
      <Outcome id="submitted" schema={{ submission_id: Workflows.OutcomeSchema.string(), ...answers }} />
    </>
  );
});
```

## Example

A step for the configurator in `SKILL.md`. `createTicket` returns `{ok: true, value} | {ok: false, error: {code}}`:

```ts
export default Workflows.defineWorkflowBlockExecute(block, async ({ config }) => {
  const title = config.title.trim();
  if (title === "") {
    return { type: "error", errorMessage: "Enter a ticket title in the step's settings." };
  }

  const result = await createTicket({ projectId: config.project_id, title });
  if (result.ok) {
    return { type: "outcome", id: "created", data: { ticket_id: result.value.id } };
  }
  switch (result.error.code) {
    case "PROJECT_NOT_FOUND":
      return { type: "outcome", id: "project_not_found", data: null };
    case "RATE_LIMITED":
      // Example refused the request, so a repeat is safe.
      return {
        type: "error",
        id: "rate_limited",
        errorMessage: "Example's rate limit was reached. Try again in a few minutes.",
        retryable: true,
        data: null,
      };
    default:
      return { type: "error", errorMessage: "Couldn't create the ticket in Example." };
  }
});
```
