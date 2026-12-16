# kort-pi-config

## Recommended: Codex subscription usage

`/usage` shows remaining quota and reset times for the active Codex CLI account. It requires `codex` on `PATH` and a Codex subscription login. It does not read credentials or make a model request.

```bash
git clone https://github.com/oliynykmax/kort-pi-config.git
mkdir -p ~/.pi/agent/extensions
cp kort-pi-config/extensions/codex-usage.ts ~/.pi/agent/extensions/
```

Run `/reload` in Pi, then `/usage`. This reports the Codex CLI account, which may differ from Pi's provider account.

## Optional extensions

Install individual extensions rather than copying the whole directory:

- `model-favourites`: saved model lists via `/fav-add`, `/fav-list`, and `/fav-remove`. If you only need a shorter model picker, try Pi's built-in `/scoped-models` first.
- `grill-me`: an opt-in questioning workflow. Skip it if you already have the `grill-me` skill.
- `init-agents`: generates an `AGENTS.md` for a project; install only if you want that workflow.
- `plan-mode` and `todo`: older, optional workflows that both register `/todos`. Prefer the current examples supplied with your Pi release, and pick one.
- `kilo-free-provider`: a legacy static catalog; verify advertised models and pricing before use.
- `skills-marketplace`: legacy optional manager; it checks remote repositories at startup. Prefer installing trusted skills selectively with Pi's native skills support.

Retired extensions: use `/name` instead of `session-name`, `/compact` or automatic compaction instead of `trigger-compact`, and Pi's built-in OpenRouter/OpenCode providers instead of the old provider shims. Update a package-managed Pi through its package manager rather than the old `self-update` plugin.

## Publishing

The scripts under `scripts/` are full mirror operations and use `rsync --delete`. Do not push-sync a selectively installed directory: it would remove all uninstalled extensions from the repository. Review the mirror diff before publishing.
