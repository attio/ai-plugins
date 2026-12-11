# Error messages

Read this file before writing user-facing error messages. For server logs, see `add-app-logging`.

Docs: `/sdk/notifications/show-toast`, `/sdk/workflows/error-handling`, `/share/code-review`.

## Writing clear messages

- **Explain what happened and what to do in plain language.** Write "Example didn't respond. Try again in a few minutes." rather than "503 from api.example.com".
- **`401` (unauthorized):** Tell the user to reconnect—for example, "Attio couldn't sign in to Example. Reconnect Example in the app's settings."
- **`403` (forbidden):** Reconnecting won't help. Name the missing permission if the vendor provides it; otherwise write something like "Your Example account doesn't have permission to do this. Ask an Example admin for access."
- **Missing input or selection:** Tell the user what to provide—for example, "Select a segment before adding this person."
- **Unexpected app errors** (such as a vendor response that doesn't match the expected schema): The user can't fix it, so show a generic message and log the failure on the server.
- **Keep messages surface-agnostic.** The same error may appear in a toast, a dialog or a workflow run, so avoid wording tied to one surface. If the app already maps a service's errors in a shared helper, add to it.

## Where to show errors

- **Record action or form submit:** Show an error toast.
- **Dialog or widget content:** Render a fallback, such as a `Banner` in a dialog or a `Widget.TextWidget` explaining what's missing.
- **Workflow blocks:** Return an error object rather than throwing (`build-workflow-blocks`).
- **`connection-added`:** Throw an `Error`—Attio shows its message to the user and cancels saving the connection (`handle-webhooks-and-events`).
