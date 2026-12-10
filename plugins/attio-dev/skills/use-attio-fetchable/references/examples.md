# Examples

Read this file before you write a `fetch` wrapper or combine calls with `@attio/fetchable`, or consume a result in a component, a block handler or a test for the first time in an app.

Docs: `/sdk/guides/making-http-requests`, `/sdk/data-fetching/use-async-cache`, `/sdk/workflows/define-workflow-block-execute`, `/sdk/workflows/error-handling`.

The vendor is a made-up email tool, Example. `ExampleError` and `errorFromStatus` are the error union and status mapping the `write-api-client` skill describes. `getExampleErrorMessage` turns an error into the text users see (`build-app` skill). Adjust paths and names to match the app.

## The `fetch` wrapper

`fromPromise` wraps each call that can reject, converting each `unknown` error into a typed code right away.

```ts
// src/example/request.ts
import { type AsyncResult, complete, errored, fromPromise, isErrored } from "@attio/fetchable";
import type { Connection } from "attio/server";
import type { z } from "zod";

import { type ExampleError, errorFromStatus } from "./errors";

export async function requestJson<T>(
  connection: Connection,
  path: string,
  schema: z.ZodType<T>,
): AsyncResult<T, ExampleError> {
  const responseResult = await fromPromise(
    fetch(`https://api.example.com/v2${path}`, {
      headers: { Accept: "application/json", Authorization: `Bearer ${connection.value}` },
      signal: AbortSignal.timeout(10_000),
    }),
  );
  if (isErrored(responseResult)) {
    return errored(isTimeout(responseResult.error) ? { code: "TIMED_OUT" } : { code: "NETWORK_ERROR" });
  }
  const response = responseResult.value;
  if (!response.ok) return errored(errorFromStatus(response.status));

  const bodyResult = await fromPromise<unknown>(response.json());
  if (isErrored(bodyResult)) {
    return errored(isTimeout(bodyResult.error) ? { code: "TIMED_OUT" } : { code: "UNEXPECTED_RESPONSE" });
  }
  const parsed = schema.safeParse(bodyResult.value);
  return parsed.success ? complete(parsed.data) : errored({ code: "UNEXPECTED_RESPONSE" });
}

function isTimeout(error: unknown): boolean {
  return error instanceof Error && error.name === "TimeoutError";
}
```

## Combining calls

`getContact` and `getList` call `requestJson` and `map` the body to the app's own type.

```ts
export async function getContactWithLists(
  connection: Connection,
  contactId: string,
): AsyncResult<{ email: string; lists: Array<List> }, ExampleError> {
  const contactResult = await getContact(connection, contactId);
  if (isErrored(contactResult)) return contactResult;
  const listsResult = await combineAsync(contactResult.value.listIds.map((listId) => getList(connection, listId)));
  if (isErrored(listsResult)) return listsResult;
  return complete({ email: contactResult.value.email, lists: listsResult.value });
}
```

A contact in hundreds of lists would start hundreds of requests at once. Cap the fan-out as the `write-api-client` skill describes.

## Server function and component

```ts
// src/app/extensions/contact-lists/get-contact-lists.server.ts
export default async function getContactLists(
  contactId: string,
): AsyncResult<{ email: string; lists: Array<List> }, ExampleError> {
  // Outside any `try` or `fromPromise`: if the connection isn't set, Attio catches this and prompts the user to connect.
  const connection = getWorkspaceConnection();
  return getContactWithLists(connection, contactId);
}
```

`useAsyncCache` suspends until the result resolves, so the component just narrows it:

```tsx
const { values, invalidate } = useAsyncCache({ contactLists: [getContactLists, contactId] });
if (isErrored(values.contactLists)) {
  return (
    <EmptyState title="Couldn't load Example lists" description={getExampleErrorMessage(values.contactLists.error)}>
      <Button label="Try again" onClick={() => invalidate("contactLists")} />
    </EmptyState>
  );
}
```

If the workspace hasn't connected Example, the getter's error passes through `useAsyncCache` to Attio, which asks the member to connect. The component never sees it.

## Block handler

```ts
// Inside a step's execute handler
const contactResult = await getContact(connection, config.contact_id);
if (isErrored(contactResult)) {
  return { type: "error", errorMessage: getExampleErrorMessage(contactResult.error) };
}
return { type: "outcome", id: "found", data: { email: contactResult.value.email } };
```

The `build-workflow-blocks` skill covers outcomes, `ErrorOutcome` and `retryable`.

## Tests

Assert on the narrowed value, so a result in the wrong state fails the test:

```ts
expect(isComplete(contactResult) && contactResult.value).toEqual({ id: "c_1", email: "ada@example.com", listIds: [] });
expect(isErrored(contactResult) && contactResult.error).toEqual({ code: "UNAUTHORIZED" });
```
