// Fails when a pull request changes a plugin without raising that plugin's `version`, compared with a base branch.
// Plugins that didn't change need no new version.
// Usage: node scripts/check-version.ts [base], where base defaults to origin/main.
import { loadConfig } from "./lib/config.ts";
import { error, report, ROOT } from "./lib/report.ts";
import { checkVersions } from "./lib/versions.ts";

const base = process.argv[2] ?? "origin/main";
const config = await loadConfig(ROOT);
const checks = checkVersions(ROOT, base, config.plugins);

if (checks.length === 0) {
  console.log(`No plugin changes since ${base}.`);
  process.exit(0);
}
for (const check of checks.filter((c) => c.problem === undefined)) {
  console.log(
    check.previous === undefined
      ? `${check.plugin} ${check.version}: hasn't shipped on ${base}, so it needs no higher version.`
      : `${check.plugin} ${check.version}: ahead of ${check.previous} on ${base}.`,
  );
}
const diagnostics = checks.flatMap((c) => (c.problem === undefined ? [] : [error("plugin.config.ts", c.problem)]));
process.exit(report(diagnostics, "Every changed plugin has a new version."));
