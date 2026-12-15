# Attio for developers

The Attio for developers plugin helps coding agents build [Attio apps](https://docs.attio.com/sdk/overview) with the App SDK. Its skills cover planning an app, building each part of it and reviewing it.

The plugin only adds skills. It doesn't connect to your Attio workspace or to any other service.

## Install

In Claude Code:

```
/plugin install attio-dev --marketplace attio/ai-plugins
```

In Codex:

```
codex plugin marketplace add attio/ai-plugins
codex plugin add attio-dev@attio
```

In Cursor, add the marketplace, then install the plugin from **Customize**:

```
cursor-agent plugin marketplace add https://github.com/attio/ai-plugins
```

In Antigravity:

```
agy plugin install https://github.com/attio/ai-plugins/plugins/attio-dev
```

The skills read the [Attio docs](https://docs.attio.com) as they work. They work best with the [Attio docs MCP server](https://docs.attio.com/sdk/guides/ai), which new apps already set up in `.mcp.json`.
