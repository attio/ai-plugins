// Fails when a plugin changed since the base branch but its `version` didn't go up.
// Usage: node scripts/check-version.ts [base], where base defaults to origin/main.
import { execFileSync } from "node:child_process";
import { compareVersions, loadConfig } from "./lib/config.ts";
import { ROOT } from "./lib/report.ts";

const base = process.argv[2] ?? "origin/main";
const git = (...args: string[]) =>
  execFileSync("git", args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const config = await loadConfig(ROOT);

let failed = false;
for (const plugin of config.plugins) {
  // --no-renames, so moving a file out of a plugin also counts as changing it.
  if (git("diff", "--name-only", "--no-renames", `${base}...HEAD`, "--", `plugins/${plugin.name}`) === "") continue;
  const path = `plugins/${plugin.name}/.claude-plugin/plugin.json`;
  if (git("ls-tree", "--name-only", base, "--", path) === "") {
    console.log(`${plugin.name} ${plugin.version} is new since ${base}.`);
    continue;
  }
  const previous = (JSON.parse(git("show", `${base}:${path}`)) as { version?: string }).version ?? "0.0.0";
  if (compareVersions(plugin.version, previous) > 0) {
    console.log(`${plugin.name} ${plugin.version} is ahead of ${base} (${previous}).`);
  } else {
    console.error(
      `${plugin.name} changed, but ${plugin.version} isn't above ${previous}. Raise its version in plugin.config.ts and run \`pnpm generate\`.`,
    );
    failed = true;
  }
}
if (!failed) console.log(`Every plugin that changed since ${base} has a new version.`);
process.exit(failed ? 1 : 0);
