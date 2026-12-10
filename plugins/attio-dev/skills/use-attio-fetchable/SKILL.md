---
name: use-attio-fetchable
description: Writes error handling in Attio apps with `@attio/fetchable`, using `Result`, `AsyncResult`, `errored`, `isErrored`, `map`, `bind`, `combineAsync` and `fromPromise`. Use when code imports `@attio/fetchable`, or when an app that depends on it changes an API client, service, server function or block handler.
user-invocable: false
---

# Handle errors with @attio/fetchable

`@attio/fetchable` is one way to return failures as data. This skill applies to apps that already depend on it. The package is experimental, so ask before adding it to an app that doesn't. The `write-api-client` skill owns the client itself: connections, the error union, when a handler may throw, timeouts and retries.

The installed `node_modules/@attio/fetchable/lib/index.d.ts` is the source of truth. Where it differs from this skill, follow it and tell the user.

## The API

Read `lib/index.d.ts` for the exports. What the types don't say:

- **Narrow with `isErrored` or `isComplete`.** Never compare `r.state` directly: an errored result has state `"error"`, not `"errored"`.
- **`map`, `bind` and `mapError` take a result, not a promise.** `map(await getLists(), toOptions)`, never `map(getLists(), toOptions)`.
- **Never give `map` an `async` callback.** Passing an `async` callback produces a `Complete` holding a promise whose rejection goes unhandled. `await` first, or use `bind`.
- **An `async` callback to `bind` returns `Errored | Promise<Result>`.** Return it from an `async` function or `await` it instead of reading it directly.
- **`bind(r, (v) => complete(f(v)))` is `map(r, f)`.**
- **`combineAsync` resolves with the first error to settle,** not the first by position. It doesn't cancel the rest, so give them a shared deadline inside the 30-second limit. If an input promise rejects, `combineAsync` rejects too, so pass it only functions that never throw. An empty input gives `complete([])` or `complete({})`.
- **`valueOrElse` drops the error.** Log it or show it first.
- `Fetchable`, `Loadable`, `pending`, `isPending` and `combine` are for loading states. Apps rarely need them, because `useAsyncCache` suspends and client code only sees a finished result.
- Don't name your own helpers `map`, `bind` or `mapError`.

## Result or throw

- **Expected failures are results:** vendor errors, timeouts, bad input, a missing record, a failed signature check. Throw only for bugs or impossible states.
- **`errored` gets a plain object with a `code`,** never a string or an `Error`, so it crosses to the client and callers can switch on it. A caller that adds a check of its own widens the union (`ExampleError | {code: "INVALID_INPUT"}`) instead of wrapping it.
- **Use `fromPromise` and `fromThrowable` around single external calls that can throw:** `fetch`, `response.json()`, `JSON.parse`, vendor SDKs or `kv`. Never wrap a function that already returns a result, or a whole handler.
- **Convert the resulting `unknown` error to a typed code right away.** An `Error` arrives at the client as `{}`, and its message can hold personal data or URLs.
- **Don't pass an explicit error type argument.** `fromPromise<V, MyError>` is an unchecked cast. A value type alone, as in `fromPromise<unknown>(response.json())`, is fine.
- **`fromPromise` only sees rejections.** It takes a promise that has already started, so a function that throws before it returns its promise throws straight past it. Make that function `async`.
- **`fromThrowable` is for synchronous code.** Given an `async` function, it returns a `Complete` holding a promise, and the rejection goes unhandled.
- **Keep connection getters outside `fromPromise` and `fromThrowable`,** just as you keep them outside `try` (`write-api-client` explains why). That includes `fromPromise` around an `async` function that calls a getter.

## Passing results up

- With several steps, return early: `if (isErrored(contactResult)) return contactResult` passes the error up with its type. Avoid nested `bind` calls.
- Handle specific codes with a `switch` on `error.code`, and return the rest:

  ```ts
  if (isErrored(deleteResult)) {
    switch (deleteResult.error.code) {
      case "NOT_FOUND":
        return complete(undefined); // Already gone, which is what we wanted.
      default:
        return deleteResult;
    }
  }
  ```

- The code that calls `fetch` returns `AsyncResult<Body, E>`. Server functions return the result as it is. Block, webhook and event handlers turn it into their own return value (`build-workflow-blocks`, `handle-webhooks-and-events`).

[references/examples.md](references/examples.md) has a `fetch` wrapper, a function that combines calls, a component and a test. Read it before you write one of those for the first time in an app.
