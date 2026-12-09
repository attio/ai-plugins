import { execFileSync } from "node:child_process";
import type { PluginConfig } from "./config.ts";
import { compareVersions } from "./config.ts";

type Versioned = Pick<PluginConfig, "name" | "version">;

const SEMVER = String.raw`(\d+\.\d+\.\d+)`;

/**
 * A plugin's release tag, such as `attio-v1.0.28`. Releases from before each plugin had its own version are tagged
 * `v<version>`. They only ever shipped this plugin's ZIP, so they count as its releases.
 */
export const LEGACY_TAG_PLUGIN = "attio";

/** A plugin's release tag, such as `attio-v1.0.28`. */
export function releaseTag(plugin: Versioned): string {
  return `${plugin.name}-v${plugin.version}`;
}

function git(root: string, ...args: string[]): string {
  return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

/** Names of the plugins with a file in `plugins/<name>/` that changed between `base` and HEAD. */
export function changedPlugins(root: string, base: string): Set<string> {
  const paths = git(root, "diff", "--name-only", `${base}...HEAD`, "--", "plugins").split("\n");
  return new Set(paths.flatMap((path) => path.split("/")[1] ?? []));
}

/**
 * The plugin's version on `base`, from its Claude Code manifest there. A plugin that isn't on `base`, or has no
 * skills there, hasn't shipped anything yet, so it has no previous version.
 */
export function baseVersion(root: string, base: string, name: string): string | undefined {
  const files = git(root, "ls-tree", "-r", "--name-only", base, "--", `plugins/${name}/`).split("\n");
  const manifest = `plugins/${name}/.claude-plugin/plugin.json`;
  const skill = new RegExp(`^plugins/${name}/skills/[^/]+/SKILL\\.md$`);
  if (!files.includes(manifest) || !files.some((file) => skill.test(file))) return undefined;
  return (JSON.parse(git(root, "show", `${base}:${manifest}`)) as { version?: string }).version;
}

export interface VersionCheck {
  plugin: string;
  version: string;
  /** The version on the base branch, if the plugin had shipped there. */
  previous: string | undefined;
  /** Set when the plugin changed without raising its version. */
  problem: string | undefined;
}

/** Checks that each plugin that changed since `base` has a higher version than on `base`. */
export function checkVersions(root: string, base: string, plugins: readonly Versioned[]): VersionCheck[] {
  const changed = changedPlugins(root, base);
  return plugins
    .filter((plugin) => changed.has(plugin.name))
    .map((plugin) => {
      const previous = baseVersion(root, base, plugin.name);
      const raised = previous === undefined || compareVersions(plugin.version, previous) > 0;
      const problem = raised
        ? undefined
        : `plugins/${plugin.name}/ changed, but the ${plugin.name} version is ${plugin.version} and ${base} has ${previous}. Raise \`version\` for ${plugin.name} in plugin.config.ts and run \`pnpm generate\`.`;
      return { plugin: plugin.name, version: plugin.version, previous, problem };
    });
}

export interface Release {
  plugin: string;
  version: string;
  tag: string;
  /** The OpenAI upload ZIP to attach. */
  zip: string;
  /** The plugin's previous release tag, so the release notes cover only the changes since then. */
  notesStartTag?: string;
}

/** The OpenAI upload ZIP's file name. */
export function zipName(plugin: Versioned): string {
  return `${plugin.name}-${plugin.version}.zip`;
}

/** The plugin's highest release tag below its current version. */
function previousTag(plugin: Versioned, tags: readonly string[], legacyTagPlugin: string): string | undefined {
  const prefix = plugin.name === legacyTagPlugin ? `(?:${plugin.name}-)?` : `${plugin.name}-`;
  const pattern = new RegExp(`^${prefix}v${SEMVER}$`);
  let best: { tag: string; version: string } | undefined;
  for (const tag of tags) {
    const version = pattern.exec(tag)?.[1];
    if (version === undefined || compareVersions(version, plugin.version) >= 0) continue;
    if (best === undefined || compareVersions(version, best.version) > 0) best = { tag, version };
  }
  return best?.tag;
}

/**
 * The releases to publish: a GitHub release with the OpenAI upload ZIP for each listed plugin whose release tag
 * doesn't exist yet. Unlisted plugins and plugins with no skills have nothing to release.
 */
export function planReleases(
  plugins: readonly Pick<PluginConfig, "name" | "version" | "listed">[],
  tags: readonly string[],
  withSkills: ReadonlySet<string>,
  legacyTagPlugin = LEGACY_TAG_PLUGIN,
): Release[] {
  const existing = new Set(tags);
  const released = (plugin: Versioned) =>
    existing.has(releaseTag(plugin)) || (plugin.name === legacyTagPlugin && existing.has(`v${plugin.version}`));
  return plugins
    .filter((plugin) => plugin.listed && withSkills.has(plugin.name) && !released(plugin))
    .map((plugin) => {
      const release: Release = {
        plugin: plugin.name,
        version: plugin.version,
        tag: releaseTag(plugin),
        zip: zipName(plugin),
      };
      const start = previousTag(plugin, tags, legacyTagPlugin);
      if (start !== undefined) release.notesStartTag = start;
      return release;
    });
}

/** Tag names from `git ls-remote --tags` output. */
export function parseTagRefs(output: string): string[] {
  return output
    .split("\n")
    .map((line) => line.split("\t")[1] ?? "")
    .filter((ref) => ref.startsWith("refs/tags/") && !ref.endsWith("^{}"))
    .map((ref) => ref.slice("refs/tags/".length));
}
