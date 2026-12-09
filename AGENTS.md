# Agent instructions

## Checks

CI runs these checks. Run them before you push.

| Command                          | Checks                                                                                |
| -------------------------------- | ------------------------------------------------------------------------------------- |
| `pnpm typecheck`                 | TypeScript types.                                                                     |
| `pnpm test`                      | Unit tests for the scripts.                                                           |
| `pnpm generate --check`          | Skills are valid, and generated files match `plugin.config.ts` and the skills.        |
| `pnpm format:check`              | Prettier formatting.                                                                  |
| `pnpm validate:hosts`            | Claude Code and Codex install the plugins and load their skills. Skips a missing CLI. |
| `pnpm build:openai-zip`          | The OpenAI upload ZIP builds.                                                         |
| `pnpm check:version origin/main` | A plugin that changed in `plugins/` raises its own `version` in `plugin.config.ts`.   |

To fix generated files, run `pnpm generate`. To fix formatting, run `pnpm format`.

## Rules

- Don't edit generated files by hand. Change `plugin.config.ts` or the skills, then run `pnpm generate`.
- When you change anything in `plugins/<name>/`, raise that plugin's `version` in `plugin.config.ts` and run `pnpm generate`. Leave the other plugins' versions alone, so their users don't get empty updates.
- Merging to `main` publishes a GitHub release with the OpenAI upload ZIP for each listed plugin whose version has no `<name>-v<version>` tag yet, such as `attio-v1.0.28`. Older tags such as `v1.0.27` are the attio plugin's. Unlisted plugins get no release.
