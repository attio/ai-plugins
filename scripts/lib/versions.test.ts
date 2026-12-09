import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fixtureRepo, skillFile } from "./fixtures.ts";
import { baseVersion, checkVersions, parseTagRefs, planReleases, releaseTag } from "./versions.ts";

function manifest(name: string, version: string): string {
  return `${JSON.stringify({ name, version })}\n`;
}

// Keeps the tests independent of the user's git config, such as commit signing and hooks.
const GIT_CONFIG = ["-c", "user.name=Test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false"];

function git(root: string, ...args: string[]): void {
  execFileSync("git", [...GIT_CONFIG, "-c", "core.hooksPath=/dev/null", ...args], { cwd: root, stdio: "pipe" });
}

/** A git repo with a `base` branch holding `files`, checked out on a new branch. */
async function gitRepo(files: Record<string, string>): Promise<string> {
  const root = await fixtureRepo(files);
  git(root, "init", "--quiet", "--initial-branch=base");
  git(root, "add", "--all");
  git(root, "commit", "--quiet", "--message=Base");
  git(root, "checkout", "--quiet", "-b", "change");
  return root;
}

async function commit(root: string, files: Record<string, string>): Promise<void> {
  for (const [path, content] of Object.entries(files)) {
    await mkdir(dirname(join(root, path)), { recursive: true });
    await writeFile(join(root, path), content);
  }
  git(root, "add", "--all");
  git(root, "commit", "--quiet", "--message=Change");
}

const BASE = {
  "plugins/crm/.claude-plugin/plugin.json": manifest("crm", "1.2.3"),
  "plugins/crm/skills/setup/SKILL.md": skillFile("setup"),
  "plugins/crm-dev/.claude-plugin/plugin.json": manifest("crm-dev", "1.2.3"),
  "plugins/crm-dev/README.md": "# CRM for developers\n",
};

describe("checkVersions", () => {
  it("needs no new version when no plugin changed", async () => {
    const root = await gitRepo(BASE);
    await commit(root, { "README.md": "# Plugins\n" });
    assert.deepEqual(checkVersions(root, "base", [{ name: "crm", version: "1.2.3" }]), []);
  });

  it("checks only the plugins that changed", async () => {
    const root = await gitRepo(BASE);
    await commit(root, { "plugins/crm/skills/setup/SKILL.md": `${skillFile("setup")}\nMore.\n` });
    const checks = checkVersions(root, "base", [
      { name: "crm", version: "1.2.3" },
      { name: "crm-dev", version: "1.2.3" },
    ]);
    assert.deepEqual(
      checks.map((c) => c.plugin),
      ["crm"],
    );
    assert.match(
      checks[0]?.problem ?? "",
      /plugins\/crm\/ changed, but the crm version is 1\.2\.3 and base has 1\.2\.3/,
    );
  });

  it("passes a changed plugin whose version went up", async () => {
    const root = await gitRepo(BASE);
    await commit(root, {
      "plugins/crm/skills/setup/SKILL.md": `${skillFile("setup")}\nMore.\n`,
      "plugins/crm/.claude-plugin/plugin.json": manifest("crm", "1.2.4"),
    });
    assert.deepEqual(checkVersions(root, "base", [{ name: "crm", version: "1.2.4" }]), [
      { plugin: "crm", version: "1.2.4", previous: "1.2.3", problem: undefined },
    ]);
  });

  it("fails a changed plugin whose version went down", async () => {
    const root = await gitRepo(BASE);
    await commit(root, { "plugins/crm/.claude-plugin/plugin.json": manifest("crm", "1.0.0") });
    const [check] = checkVersions(root, "base", [{ name: "crm", version: "1.0.0" }]);
    assert.match(check?.problem ?? "", /Raise `version` for crm in plugin\.config\.ts/);
  });

  it("accepts any version for a plugin that's new, or had no skills, on the base", async () => {
    const root = await gitRepo(BASE);
    await commit(root, {
      "plugins/crm-dev/.claude-plugin/plugin.json": manifest("crm-dev", "1.0.0"),
      "plugins/crm-dev/skills/build/SKILL.md": skillFile("build"),
      "plugins/crm-ops/.claude-plugin/plugin.json": manifest("crm-ops", "0.1.0"),
      "plugins/crm-ops/skills/run/SKILL.md": skillFile("run"),
    });
    const checks = checkVersions(root, "base", [
      { name: "crm-dev", version: "1.0.0" },
      { name: "crm-ops", version: "0.1.0" },
    ]);
    assert.deepEqual(
      checks.map((c) => [c.plugin, c.previous, c.problem]),
      [
        ["crm-dev", undefined, undefined],
        ["crm-ops", undefined, undefined],
      ],
    );
  });
});

describe("baseVersion", () => {
  it("reads the plugin's own manifest on the base", async () => {
    const root = await gitRepo({ ...BASE, "plugins/crm/.claude-plugin/plugin.json": manifest("crm", "2.0.0") });
    await commit(root, { "plugins/crm/.claude-plugin/plugin.json": manifest("crm", "2.0.1") });
    assert.equal(baseVersion(root, "base", "crm"), "2.0.0");
    assert.equal(baseVersion(root, "base", "crm-dev"), undefined);
    assert.equal(baseVersion(root, "base", "missing"), undefined);
  });
});

describe("planReleases", () => {
  const plugins = [
    { name: "crm", version: "1.2.3", listed: true },
    { name: "crm-dev", version: "1.0.0", listed: false },
  ];
  const skilled = new Set(["crm", "crm-dev"]);

  it("tags each plugin with its own name and version", () => {
    assert.equal(releaseTag({ name: "crm-dev", version: "1.0.0" }), "crm-dev-v1.0.0");
  });

  it("releases each listed plugin whose tag is missing, with its ZIP", () => {
    assert.deepEqual(planReleases(plugins, ["crm-v1.2.2"], skilled, "crm"), [
      { plugin: "crm", version: "1.2.3", tag: "crm-v1.2.3", zip: "crm-1.2.3.zip", notesStartTag: "crm-v1.2.2" },
    ]);
  });

  it("counts a `v<version>` tag from before the split as the legacy plugin's release", () => {
    assert.deepEqual(planReleases(plugins, ["v1.2.3"], skilled, "crm"), []);
    assert.deepEqual(planReleases(plugins, ["v1.2.3"], skilled, "other"), [
      { plugin: "crm", version: "1.2.3", tag: "crm-v1.2.3", zip: "crm-1.2.3.zip" },
    ]);
    const [next] = planReleases([{ name: "crm", version: "1.2.4", listed: true }], ["v1.2.3"], skilled, "crm");
    assert.equal(next?.notesStartTag, "v1.2.3");
  });

  it("skips plugins that are already tagged or have no skills", () => {
    assert.deepEqual(planReleases(plugins, ["crm-v1.2.3"], new Set(["crm"]), "crm"), []);
    assert.deepEqual(planReleases(plugins, [], new Set(["crm-dev"]), "crm"), []);
  });

  it("starts the release notes at the plugin's highest earlier tag", () => {
    const tags = ["crm-v1.2.0", "crm-v1.10.0", "crm-v1.1.9", "crm-dev-v1.2.2", "v1.2.2"];
    const [release] = planReleases([{ name: "crm", version: "1.10.1", listed: true }], tags, skilled, "other");
    assert.equal(release?.notesStartTag, "crm-v1.10.0");
    const [first] = planReleases([{ name: "crm", version: "1.2.3", listed: true }], ["crm-dev-v1.2.2"], skilled, "crm");
    assert.equal(first?.notesStartTag, undefined);
  });
});

describe("parseTagRefs", () => {
  it("reads tag names and drops peeled refs", () => {
    const output = "abc\trefs/tags/v1.0.27\nabc\trefs/tags/attio-v1.0.28\ndef\trefs/tags/attio-v1.0.28^{}\n";
    assert.deepEqual(parseTagRefs(output), ["v1.0.27", "attio-v1.0.28"]);
  });
});
