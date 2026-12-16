# kort-pi-config

## Recommended: Codex subscription usage

`/usage` shows remaining quota and reset times for the active Codex CLI account. It requires `codex` on `PATH` and a Codex subscription login. It does not read credentials or make a model request.

```bash
git clone https://github.com/oliynykmax/kort-pi-config.git
mkdir -p ~/.pi/agent/extensions
cp kort-pi-config/extensions/codex-usage.ts ~/.pi/agent/extensions/
```

Run `/reload` in Pi, then `/usage`. This reports the Codex CLI account, which may differ from Pi's provider account.

## Optional: Exa web search and page fetching

```bash
pi mcp add exa \
  --url 'https://mcp.exa.ai/mcp?tools=web_search_exa,web_fetch_exa' \
  --exposure codemode --description 'Search the public web and fetch page text.'
pi mcp list
```

Run `/reload` in Pi. Search and fetch work without login, subject to Exa's free rate limit. This adds only the Exa server to your existing MCP configuration.

## Optional: guided `AGENTS.md` setup

Install the `init` skill and run `/skill:init [focus]`. It guides Pi to create or update the repository's `AGENTS.md` in at most 200 words, without a separate extension or pre-scan.

```bash
mkdir -p ~/.pi/agent/skills
cp -R kort-pi-config/skills/init ~/.pi/agent/skills/
```

Run `/reload` in Pi to discover the skill.

Retired extensions: use `/name` instead of `session-name`, `/compact` or automatic compaction instead of `trigger-compact`, and Pi's built-in OpenRouter/OpenCode providers instead of the old provider shims. Update a package-managed Pi through its package manager rather than the old `self-update` plugin.

## Publishing

The scripts under `scripts/` are full mirror operations and use `rsync --delete`. Do not push-sync a selectively installed directory: it would remove all uninstalled extensions from the repository. Review the mirror diff before publishing.
