# Agent instructions

## Checks

CI runs these checks. Run them before you push.

| Command                          | Checks                                                                                                                                                           |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm typecheck`                 | TypeScript types.                                                                                                                                                |
| `pnpm test`                      | Unit tests for the scripts.                                                                                                                                      |
| `pnpm generate --check`          | Skills are valid, and generated files match `plugin.config.ts` and the skills.                                                                                   |
| `pnpm format:check`              | Prettier formatting.                                                                                                                                             |
| `pnpm validate:hosts`            | Claude Code and Codex install the plugins and load their skills. Skips a missing CLI.                                                                            |
| `pnpm build:openai-zip`          | The OpenAI upload ZIP builds.                                                                                                                                    |
| `pnpm check:version origin/main` | A plugin that changed raises its own `version` in `plugin.config.ts`. CI runs it only for pull requests into `main`, so pull requests higher in a stack skip it. |

To fix generated files, run `pnpm generate`. To fix formatting, run `pnpm format`.

## Rules

- Don't edit generated files by hand. Change `plugin.config.ts` or the skills, then run `pnpm generate`.
- When you change anything in `plugins/<name>/`, raise that plugin's `version` in `plugin.config.ts` and run `pnpm generate`. A stack of pull requests raises it once.
