// Works out what to release: each listed plugin with skills whose `<plugin>-v<version>` tag isn't on origin yet.
// Prints the plan. On GitHub Actions, also writes it to the step outputs `releases` (a JSON array) and `zips` (the
// plugins to build an OpenAI upload ZIP for, separated by spaces).
import { execFileSync } from "node:child_process";
import { appendFile } from "node:fs/promises";
import { loadConfig } from "./lib/config.ts";
import { ROOT } from "./lib/report.ts";
import { loadSkills } from "./lib/skills.ts";
import { parseTagRefs, planReleases } from "./lib/versions.ts";

const config = await loadConfig(ROOT);
const skills = await loadSkills(
  ROOT,
  config.plugins.map((p) => p.name),
);
const tags = parseTagRefs(execFileSync("git", ["ls-remote", "--tags", "origin"], { cwd: ROOT, encoding: "utf8" }));
const releases = planReleases(config.plugins, tags, new Set(skills.map((s) => s.plugin)));

for (const plugin of config.plugins) {
  const release = releases.find((r) => r.plugin === plugin.name);
  if (release === undefined) {
    console.log(`${plugin.name} ${plugin.version}: nothing to release.`);
  } else {
    console.log(`${plugin.name} ${plugin.version}: release ${release.tag} with dist/${release.zip}.`);
  }
}

const output = process.env["GITHUB_OUTPUT"];
if (output !== undefined) {
  const zips = releases.map((r) => r.plugin).join(" ");
  await appendFile(output, `releases=${JSON.stringify(releases)}\nzips=${zips}\n`);
}
