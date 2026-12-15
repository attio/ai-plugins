import type { Config, PluginConfig } from "./config.ts";
import { repositoryUrl } from "./config.ts";
import type { Skill } from "./skills.ts";
import { summary } from "./skills.ts";

export const AGENT_PLUGIN_SCHEMA = "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json";
export const AGENT_PLUGIN_MCP_SCHEMA = "https://agent-plugins.org/schemas/1.0.0/mcp.schema.json";
export const ANTIGRAVITY_PLUGIN_SCHEMA = "https://antigravity.google/schemas/v1/plugin.json";

/** MCP config files the generator removes when a plugin has no MCP server. */
export function mcpFiles(plugin: PluginConfig): string[] {
  return ["mcp.json", ".mcp.json", "mcp_config.json"].map((file) => `plugins/${plugin.name}/${file}`);
}

export const ROOT_README = "README.md";

function hasMcp(plugin: PluginConfig): boolean {
  return Object.keys(plugin.mcpServers).length > 0;
}

function json(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function claudeCategory(plugin: PluginConfig): string {
  if (plugin.claudeCategory !== undefined) return plugin.claudeCategory;
  return plugin.category === "Developer Tools" ? "development" : plugin.category.toLowerCase().replace(/\W+/g, "-");
}

/** Each plugin installs from its folder in this repo. */
function gitSource(plugin: PluginConfig, url: string) {
  return {
    source: "git-subdir",
    url,
    path: `plugins/${plugin.name}`,
  };
}

/** OpenAI and Codex manifest, in the portable Agent Plugins format. Cursor and Antigravity can load it too. */
function openaiManifest(config: Config, plugin: PluginConfig) {
  const { openai } = plugin;
  const interfaceFields = {
    displayName: plugin.displayName,
    shortDescription: openai.shortDescription,
    longDescription: openai.longDescription,
    developerName: config.author.name,
    category: plugin.category,
    capabilities: openai.capabilities,
    websiteURL: config.links.website,
    supportURL: config.links.support,
    privacyPolicyURL: config.links.privacyPolicy,
    termsOfServiceURL: plugin.termsOfService ?? config.links.termsOfService,
    defaultPrompt: openai.defaultPrompts.length > 0 ? openai.defaultPrompts : undefined,
    brandColor: openai.brandColor,
    brandColorDark: openai.brandColorDark,
    composerIcon: openai.composerIcon,
    logo: openai.logo,
    logoDark: openai.logoDark,
  };
  const review = openai.review && {
    test_cases: {
      positive: openai.review.positive.map((c) => ({
        description: c.description,
        prompt: c.prompt,
        tools_triggered: c.toolsTriggered.join(", "),
        expected_behavior: c.expectedBehavior,
      })),
      negative: openai.review.negative.map((c) => ({ description: c.description, prompt: c.prompt })),
    },
    demo_recording_url: openai.review.demoRecordingUrl,
    commerce: openai.review.commerce,
    commerce_description: openai.review.commerceDescription,
  };
  return {
    $schema: AGENT_PLUGIN_SCHEMA,
    name: plugin.name,
    version: plugin.version,
    description: plugin.description,
    author: config.author,
    homepage: config.links.website,
    repository: repositoryUrl(config),
    license: config.license,
    keywords: plugin.keywords,
    extensions: {
      "com.openai": {
        interface: interfaceFields,
        onboardingSkill: openai.onboardingSkill && `./skills/${openai.onboardingSkill}/SKILL.md`,
        review,
      },
    },
  };
}

function claudeManifest(config: Config, plugin: PluginConfig) {
  return {
    name: plugin.name,
    displayName: plugin.displayName,
    version: plugin.version,
    description: plugin.description,
    author: config.author,
    homepage: config.links.website,
    repository: repositoryUrl(config),
    license: config.license,
    keywords: plugin.keywords,
    documentationUrl: config.links.documentation,
    supportUrl: config.links.support,
    privacyPolicyUrl: config.links.privacyPolicy,
    termsOfServiceUrl: plugin.termsOfService ?? config.links.termsOfService,
    icon: plugin.icon,
  };
}

/** Cursor and Antigravity take the logo as a path inside the plugin, without the leading `./`. */
function logo(plugin: PluginConfig): string | undefined {
  return plugin.icon?.replace(/^\.\//, "");
}

/** Cursor manifest. Cursor finds the skills and the portable `mcp.json` in the plugin folder by itself. */
function cursorManifest(config: Config, plugin: PluginConfig) {
  return {
    name: plugin.name,
    displayName: plugin.displayName,
    version: plugin.version,
    description: plugin.description,
    author: { name: config.author.name },
    homepage: config.links.website,
    repository: repositoryUrl(config),
    license: config.license,
    keywords: plugin.keywords,
    logo: logo(plugin),
  };
}

/**
 * Antigravity's own manifest, which it reads instead of the portable `plugin.json` so the listing gets a display
 * name, logo and prompts.
 * @see https://antigravity.google/docs/build-plugins
 */
function antigravityManifest(config: Config, plugin: PluginConfig) {
  const prompts = plugin.openai.defaultPrompts;
  return {
    $schema: ANTIGRAVITY_PLUGIN_SCHEMA,
    name: plugin.name,
    displayName: plugin.displayName,
    version: plugin.version,
    description: plugin.description,
    logo: logo(plugin),
    // The starter prompts are the same on every host that shows them.
    suggestedPrompts: prompts.length > 0 ? prompts : undefined,
    author: config.author,
    homepage: config.links.website,
    repository: repositoryUrl(config),
    license: config.license,
    keywords: plugin.keywords,
  };
}

function openaiMcpConfig(plugin: PluginConfig) {
  const servers = Object.fromEntries(
    Object.entries(plugin.mcpServers).map(([name, server]) => [name, { type: "streamable-http", url: server.url }]),
  );
  return { $schema: AGENT_PLUGIN_MCP_SCHEMA, mcpServers: servers };
}

function claudeMcpConfig(plugin: PluginConfig) {
  const servers = Object.fromEntries(
    Object.entries(plugin.mcpServers).map(([name, server]) => [name, { type: "http", url: server.url }]),
  );
  return { mcpServers: servers };
}

/** With its own manifest, Antigravity reads MCP servers from `mcp_config.json` and ignores `mcp.json`. */
function antigravityMcpConfig(plugin: PluginConfig) {
  const servers = Object.fromEntries(
    Object.entries(plugin.mcpServers).map(([name, server]) => [name, { serverUrl: server.url }]),
  );
  return { mcpServers: servers };
}

function codexMarketplace(config: Config) {
  return {
    name: config.marketplace.name,
    interface: { displayName: config.marketplace.displayName },
    plugins: config.plugins.map((plugin) => ({
      name: plugin.name,
      // Codex needs these fields to display the listing before the plugin is installed.
      description: plugin.description,
      interface: { displayName: plugin.displayName },
      category: plugin.category,
      source: gitSource(plugin, `${repositoryUrl(config)}.git`),
      policy: {
        installation: "AVAILABLE",
        authentication: hasMcp(plugin) ? "ON_INSTALL" : "ON_USE",
      },
    })),
  };
}

function claudeMarketplace(config: Config) {
  return {
    name: config.marketplace.name,
    owner: { name: config.author.name, url: config.author.url },
    description: config.marketplace.description,
    plugins: config.plugins.map((plugin) => ({
      name: plugin.name,
      // Claude Code reads plugin.json for relative sources; Git sources need these fields in the listing.
      displayName: plugin.displayName,
      description: plugin.description,
      author: config.author,
      homepage: config.links.website,
      repository: repositoryUrl(config),
      license: config.license,
      category: claudeCategory(plugin),
      keywords: plugin.keywords,
      source: gitSource(plugin, `${repositoryUrl(config)}.git`),
    })),
  };
}

/** Cursor reads the rest of each listing from the plugin's own manifest. */
function cursorMarketplace(config: Config) {
  return {
    name: config.marketplace.name,
    owner: { name: config.author.name },
    plugins: config.plugins.map((plugin) => ({
      name: plugin.name,
      source: `plugins/${plugin.name}`,
      description: plugin.description,
    })),
  };
}

function escapeCell(text: string): string {
  return text.replace(/\|/g, "\\|");
}

function skillsTable(skills: readonly Skill[]): string {
  if (skills.length === 0) return "No skills yet.";
  const rows = skills.map((skill) => {
    const description = skill.frontmatter?.["description"];
    const text = typeof description === "string" ? summary(description) : "";
    return `| [\`${skill.name}\`](plugins/${skill.plugin}/skills/${skill.name}/SKILL.md) | ${escapeCell(text)} |`;
  });
  return ["| Skill | Description |", "| --- | --- |", ...rows].join("\n");
}

/** One heading and table per plugin, in config order. */
function skillsSections(config: Config, skills: readonly Skill[]): string {
  return config.plugins
    .map((p) => `### \`${p.name}\`\n\n${skillsTable(skills.filter((s) => s.plugin === p.name))}`)
    .join("\n\n");
}

function pluginsTable(config: Config): string {
  const rows = config.plugins.map((p) => `| [\`${p.name}\`](plugins/${p.name}) | ${escapeCell(p.description)} |`);
  return ["| Plugin | Description |", "| --- | --- |", ...rows].join("\n");
}

function installBlock(config: Config): string {
  const marketplace = config.marketplace.name;
  const claude = config.plugins.map((p) => `/plugin install ${p.name} --marketplace ${config.repository}`);
  const codex = [
    `codex plugin marketplace add ${config.repository}`,
    ...config.plugins.map((p) => `codex plugin add ${p.name}@${marketplace}`),
  ];
  const url = repositoryUrl(config);
  const cursor = [`cursor-agent plugin marketplace add ${url}`];
  const antigravity = config.plugins.map((p) => `agy plugin install ${url}/plugins/${p.name}`);
  return [
    "In Claude Code:",
    "",
    "```",
    ...claude,
    "```",
    "",
    "In Codex:",
    "",
    "```",
    ...codex,
    "```",
    "",
    "In Cursor, add the marketplace, then install the plugins from **Customize**:",
    "",
    "```",
    ...cursor,
    "```",
    "",
    "In Antigravity:",
    "",
    "```",
    ...antigravity,
    "```",
  ].join("\n");
}

/** Replaces each `<!-- BEGIN GENERATED: name -->` ... `<!-- END GENERATED: name -->` section. */
export function renderSections(current: string, sections: Record<string, string>, path: string): string {
  let text = current;
  for (const [name, content] of Object.entries(sections)) {
    const begin = `<!-- BEGIN GENERATED: ${name} -->`;
    const end = `<!-- END GENERATED: ${name} -->`;
    const start = text.indexOf(begin);
    const stop = text.indexOf(end);
    if (start === -1 || stop === -1 || stop < start) {
      throw new Error(`${path} needs a "${begin}" line followed by a "${end}" line`);
    }
    text = `${text.slice(0, start + begin.length)}\n${content}\n${text.slice(stop)}`;
  }
  return text;
}

/**
 * Every generated file, keyed by repo-relative path. `readme` is the current README text, because only its
 * marked sections are generated.
 */
export function buildOutputs(config: Config, skills: readonly Skill[], readme: string): Map<string, string> {
  const outputs = new Map<string, string>();
  for (const plugin of config.plugins) {
    const dir = `plugins/${plugin.name}`;
    outputs.set(`${dir}/plugin.json`, json(openaiManifest(config, plugin)));
    outputs.set(`${dir}/.claude-plugin/plugin.json`, json(claudeManifest(config, plugin)));
    outputs.set(`${dir}/.cursor-plugin/plugin.json`, json(cursorManifest(config, plugin)));
    outputs.set(`${dir}/.antigravity-plugin/plugin.json`, json(antigravityManifest(config, plugin)));
    if (hasMcp(plugin)) {
      outputs.set(`${dir}/mcp.json`, json(openaiMcpConfig(plugin)));
      outputs.set(`${dir}/.mcp.json`, json(claudeMcpConfig(plugin)));
      outputs.set(`${dir}/mcp_config.json`, json(antigravityMcpConfig(plugin)));
    }
  }
  const sections = {
    plugins: pluginsTable(config),
    skills: skillsSections(config, skills),
    install: installBlock(config),
  };
  outputs.set(ROOT_README, renderSections(readme, sections, ROOT_README));
  outputs.set(".agents/plugins/marketplace.json", json(codexMarketplace(config)));
  outputs.set(".claude-plugin/marketplace.json", json(claudeMarketplace(config)));
  outputs.set(".cursor-plugin/marketplace.json", json(cursorMarketplace(config)));
  return outputs;
}
