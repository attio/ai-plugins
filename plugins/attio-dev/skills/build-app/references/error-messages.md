# Error messages

Read this file before you write error text a user will see. Log lines are in the `add-app-logging` skill.

Docs: `/sdk/notifications/show-toast`, `/sdk/workflows/error-handling`, `/share/code-review`.

## What a message says

- **Explain what happened and what to do** in plain language: "Example didn't respond. Try again in a few minutes.", not "503 from api.example.com".
- **`401`:** Reconnecting fixes it. "Attio couldn't sign in to Example. Reconnect Example in the app's settings."
- **`403`:** Reconnecting won't fix it. Name the missing permission if the vendor tells you which one is missing; otherwise: "Your Example account doesn't have permission to do this. Ask an Example admin for access."
- **A missing selection:** Say what to choose, such as "Select a segment before adding this person."
- **A bug in the app** (such as a vendor response that doesn't match the schema): The user can't fix it, so show a general message and log where it failed.
- **Keep wording surface-agnostic.** The same error can surface in a toast, a dialog or a workflow run, so don't phrase it for just one of them. If the app already centralizes a service's error messages in one function, add to it.

## Where errors show

- **Record action or form submit:** An error toast.
- **Dialog or widget content:** A fallback, such as a `Banner` in a dialog or a `Widget.TextWidget` explaining what's missing.
- **Workflow blocks:** A returned error, not a throw (`build-workflow-blocks`).
- **`connection-added`:** A thrown `Error`, whose message is shown to the person connecting and prevents the connection from being saved (`handle-webhooks-and-events`).
