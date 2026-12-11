# Calling Attio from the server

Read this file before server code reads or writes Attio data.

Server code calls `https://api.attio.com/v2/...` with `Authorization: Bearer ${ATTIO_API_TOKEN}` (from `attio/server`), which acts as the app with all its scopes.

- Scopes are set in the developer console, not in code. Each endpoint's page under `/rest-api/endpoint-reference/` lists the scopes it needs, so tell the user which scopes to add.
- For a write that can run twice, such as in a retried step or a redelivered webhook, use the upsert endpoint (`PUT` with `matching_attribute`) instead of creating a new record. Notes, tasks and meetings can only be created, so check whether an earlier run already created one first.
- If the app also reacts to changes in Attio (through a webhook subscription or a workflow), make sure its own writes don't trigger a loop: filter the subscription (`/rest-api/guides/webhooks`) and skip writes that wouldn't change anything.
- Read the docs before you write a call: `/rest-api/attribute-types/attribute-types` for value shapes, which differ between reading and writing, `/rest-api/guides/activities` for logging calls and other events, `/rest-api/guides/linking-referenced-records`, `/rest-api/guides/pagination`, and `/rest-api/guides/rate-limiting`. Each endpoint's page lists its errors.
