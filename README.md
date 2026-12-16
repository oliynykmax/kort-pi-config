# kort-pi-config

## Recommended: Codex subscription usage

`/usage` shows remaining quota and reset times for the active Codex CLI account. It requires `codex` on `PATH` and a Codex subscription login. It does not read credentials or make a model request.

```bash
git clone https://github.com/oliynykmax/kort-pi-config.git
mkdir -p ~/.pi/agent/extensions
cp kort-pi-config/extensions/codex-usage.ts ~/.pi/agent/extensions/
```

Run `/reload` in Pi, then `/usage`. This reports the Codex CLI account, which may differ from Pi's provider account.

## Optional: guided `AGENTS.md` setup

Install `extensions/init-agents.ts` separately if you want `/init [focus]`. It scans project files for the stack, package manager, development commands, and CI, asks about missing details, then starts a model turn to create or update the repository's `AGENTS.md`.

Retired extensions: use `/name` instead of `session-name`, `/compact` or automatic compaction instead of `trigger-compact`, and Pi's built-in OpenRouter/OpenCode providers instead of the old provider shims. Update a package-managed Pi through its package manager rather than the old `self-update` plugin.

## Publishing

The scripts under `scripts/` are full mirror operations and use `rsync --delete`. Do not push-sync a selectively installed directory: it would remove all uninstalled extensions from the repository. Review the mirror diff before publishing.
