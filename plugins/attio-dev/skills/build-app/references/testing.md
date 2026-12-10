# Testing

Read this file before you add or fix tests.

Docs: no page covers testing.

The app template has no test runner. If the app already has one, use it and follow the style of its existing tests. If it has none and the change adds logic worth testing, suggest one (the config below is for Vitest) and ask before you add the dependency.

- **`attio/server` and `attio/client` only work inside Attio,** so tests alias them to small mocks that export only what the code under test imports, such as `export const getWorkspaceConnection = () => ({value: "test-token"})` or an in-memory `kv`.
- **Importing a handler file such as `execute.ts` pulls in `block.ts` and the `attio` package,** which may not load in the test runner. It's easier to put a handler's decisions (which outcome, which error, whether it's retryable) and its `kv` logic in plain functions and test those. To test the handler file itself, mock `./block` and add `Workflows` to the `attio/server` mock.
- **A mocked `timingSafeEqual` must throw a `RangeError` when the lengths differ,** as the real one does.
- **Test the failure paths of `connection-added`.** A bug there stops anyone from connecting the app.

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    server: { deps: { inline: ["attio"] } },
    alias: {
      "attio/server": new URL("./src/__mocks__/attio-server.ts", import.meta.url).pathname,
    },
  },
});
```
