# Actions, dialogs, notifications and navigation

Read this file when you build a record, bulk, object or call recording action, open a dialog, show a toast, call `confirm` or `alert`, or navigate in Attio.

Docs: `/sdk/extensions/record-action`, `/sdk/extensions/bulk-record-action`, `/sdk/extensions/object-action`, `/sdk/extensions/call-recording-transcript-text-action`, `/sdk/dialogs/show-dialog`, `/sdk/dialogs/dialog-list`, `/sdk/notifications/show-toast`, `/sdk/notifications/confirm`, `/sdk/notifications/alert`, `/sdk/navigation/overview`, `/sdk/navigation/navigate`, `/sdk/navigation/attio-link`.

## Actions

- **Check the inputs first.** If a required value is missing, such as a person with no email address, show a toast that says how to fix it and return before you open anything.
- **Without `objects`, an action shows on every object.**

## Dialogs

- **`showDialog()` resolves when the dialog closes,** and rejects if it couldn't open, such as when the member cancels an "unsaved changes" prompt. A dialog opened from a dialog stacks on top, with breadcrumbs.
- **`Button` components move to the footer,** except inside a `Table.Cell`, and `keyboardHint` only works in footer buttons. A `variant="primary"` button renders as secondary, because the form's `SubmitButton` is the dialog's primary action.
- **`LoadingState` fills the whole dialog** and hides everything else.
- **If loading fails,** render a `Banner` that says what to do, and a `Button` that calls `hideDialog()`.
- **After a successful submit,** call `hideDialog()`, then show a toast if there's a result to report.
- **For picking from a list, use `DialogList`.** Each `DialogList.Item` needs `icon`, `onTrigger` and `actionLabel` (the footer button's label). Pass an `emptyState` that says why the list is empty.

## Toasts

- **`showToast()` needs a `variant`:** `neutral`, `success`, `warning` or `error`.
- **For a slow job,** show a `neutral` toast that stays open, then replace it with the result using `upsertToast` (`updateToast` does nothing if the member already dismissed it). Both preserve any fields you omit, so set `durationMs` on the result or the toast will stay open forever.

```tsx
const { upsertToast } = await showToast({
  variant: "neutral",
  title: "Sending to Example",
  durationMs: Number.POSITIVE_INFINITY,
});
const sent = await sendToExample(recordId); // a server function that returns false on failure
await upsertToast(
  sent
    ? { variant: "success", title: "Sent to Example", durationMs: 4_000 }
    : { variant: "error", title: "Couldn't send to Example", text: "Try again in a few minutes.", durationMs: 8_000 },
);
```

- **Call `hideToast()` only when there's no result to show,** such as when a successful action navigates away.

## Confirm and alert

- **Call `confirm()` before anything destructive or hard to undo.** Name the action in `confirmLabel` ("Delete invoice", not "OK") and set `confirmVariant: "destructive"`. It resolves to `false` when the member cancels.
- **Use `alert()` only when the member must stop and read.** Otherwise use a toast.

## Bulk record actions

- **`runRecordBatches(options, worker)` calls the worker once per batch of record ids,** so each server call stays within the 30-second timeout. Never send every record id to one server call. A `batchSize` over 250 throws.
- **It shows its own progress toast,** so don't show another. The default text uses the object's slug, such as "Processing people…". To change it, return `{title, text}` from `onStart`, `onProgress`, `onComplete` or `onError`.
- **Always return your own text from `onError`.** The default error toast shows the thrown error's `message`.
- **It stops at the first batch that throws** and resolves to `{success: false, partialResults, error}`. Tell the user how many records succeeded.

```tsx
onTrigger: async ({ runRecordBatches }) => {
  await runRecordBatches(
    {
      batchSize: 100,
      onStart: () => ({ title: "Adding people to Example" }),
      onComplete: ({ processedRecords }) => ({ title: `Added ${processedRecords} people to Example` }),
      onError: ({ processedRecords, totalRecords }, error) => ({
        title: "Couldn't add all people to Example",
        text:
          processedRecords > 0
            ? `Added ${processedRecords} of ${totalRecords} people. ${formatExampleError(error)}`
            : formatExampleError(error),
      }),
    },
    async (batch) => {
      const result = await addPeopleToExample(batch.recordIds); // a server function returning a Result
      if (!result.ok) throw result.error;
    },
  );
},
```

## Navigation

- **Build routes with `Destinations`:** `appPage(slug)`, `record(record, {tab})` and `appSettings()`. Page slugs and record tab ids are typed from `.attio/register.d.ts`, which the CLI writes on every build.
- **Use `AttioLink` for clickable text** so cmd-click and "Copy link" work; its children must be a single text string. Use `navigate()` from event handlers, such as after a successful action.
- **A destination that can't be resolved never throws.** `AttioLink` renders plain text, and `navigate` does nothing and logs to the browser console. Check links by clicking them in Attio.
- **`navigate()` from an open dialog asks the member to confirm** before it leaves. Everywhere else it navigates immediately.
- **`Link` is for sites outside Attio.** It opens a new tab after the member confirms.
