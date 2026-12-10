# Pagination, fan-out and retries

Read this file before you write a call that pages through results, runs requests in parallel, retries, or has a side effect that could run twice.

Docs: `/sdk/server/server-functions` (timeout), `/sdk/workflows/block-lifecycle`, `/sdk/workflows/error-handling`, `/sdk/server/available-globals`.

The code builds on `request` and `ExampleError` in [example-client.md](example-client.md).

## Time budget

Server functions stop after 30 seconds.

- One request's timeout plus the loop's budget stays under 30 seconds, with room to return.
- A loop checks the budget before each request, so it never starts one it can't finish.
- If a job can't fit, split it: let the user load more, store a cursor and continue in the next call, or let a workflow defer and the vendor call back.

## Pagination

```ts
const ContactPageSchema = z.object({ data: z.array(ContactSchema), next_cursor: z.string().nullable() });

// The budget plus one request's 10-second timeout stays under the 30-second limit.
const LIST_BUDGET_MS = 15_000;

export async function listRecentContacts(
  connection: Connection,
): Promise<Result<{ contacts: Array<Contact>; complete: boolean }, ExampleError>> {
  const deadline = Date.now() + LIST_BUDGET_MS;
  const contacts: Array<Contact> = [];
  let cursor: string | null = null;
  do {
    if (Date.now() > deadline) return { ok: true, value: { contacts, complete: false } };
    // Most recently updated first, so a cut-off list keeps the ones that matter most.
    const query: URLSearchParams = new URLSearchParams({ sort: "-updated_at", limit: "100" });
    if (cursor !== null) query.set("cursor", cursor);
    const page = await request(connection, `/contacts?${query.toString()}`, ContactPageSchema);
    if (!page.ok) return page;
    contacts.push(...page.value.data);
    cursor = page.value.next_cursor;
  } while (cursor !== null);
  return { ok: true, value: { contacts, complete: true } };
}
```

- Return `complete: false` rather than an error when the budget runs out, and let the caller say so ("Showing the 500 most recent contacts").
- Use the largest page size the vendor allows, and filter server-side when the vendor supports it.
- **For a combobox, such as a workflow block's dropdown, prefer a typeahead.** Send what the member types to the vendor's search or filter endpoint, so each call returns one small page of matches instead of the whole list. When the vendor can't search, page through the list as above, load it once, and filter it client-side in the options provider's `search` (`build-workflow-blocks` covers options providers).

## Fan-out

When you need one request per item, such as details for 50 contacts:

- Prefer a batch endpoint if the vendor has one.
- Otherwise check the vendor's rate limits and cap concurrency accordingly (often 3 to 5 at a time), leaving headroom because multiple workflows and users can hit the app at once—and with a workspace connection, every member's calls share one account limit.
- Stop starting new requests after the first rate-limit response, and share one deadline across all of them.

## Retries

Retry in one layer only, chosen by the caller:

- **Server function, from a widget or an action:** Retry once if the vendor asks for a short wait (a few seconds), then return the error. The user can try again.
- **Workflow step:** Don't wait inside the step, because a step that times out fails without a retry. Return `{type: "error", errorMessage, retryable: true}` and Attio runs the step again, if running it again is safe (below).
- **Webhook handler:** Rely on the vendor's redelivery (`handle-webhooks-and-events` skill).

## Calls that aren't safe to repeat

For each call that changes something:

1. **Safe to repeat** (a `PUT` of the same value, a `DELETE`, an upsert, "add to list" that ignores duplicates): retry freely.
2. **Not safe to repeat** (sending an email, creating a record): look for an earlier result first, such as a record with your external id, or don't set `retryable`, so it runs at most once.
