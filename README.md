# kort-pi-config

## Recommended: Codex subscription usage

`/usage` shows remaining quota and reset times for the active Codex CLI account. It requires `codex` on `PATH` and a Codex subscription login. It does not read credentials or make a model request.

```bash
git clone https://github.com/oliynykmax/kort-pi-config.git
mkdir -p ~/.pi/agent/extensions
cp kort-pi-config/extensions/codex-usage.ts ~/.pi/agent/extensions/
```

Run `/reload` in Pi, then `/usage`. This reports the Codex CLI account, which may differ from Pi's provider account.

## Optional: Pi Buddy for Telegram

[`pi-buddy.ts`](extensions/pi-buddy.ts) adapts [Mario Zechner's pi-telegram](https://github.com/badlogic/pi-telegram) to use Telegram Rich Messages for streaming and final replies, with plain-text fallback. Install it with:

```bash
mkdir -p ~/.pi/agent/extensions
cp kort-pi-config/extensions/pi-buddy.ts ~/.pi/agent/extensions/
```

Run `/reload`, then `/telegram-connect` in the Pi session you want to use from Telegram. `/telegram-disconnect` releases the bot so another session can connect. Pi Buddy uses that session's current tools, model, and working directory; this is not a filesystem sandbox.

Send a photo, text/log/CSV file, XLSX workbook, or PDF with a caption. Pi gets a bounded excerpt for supported documents and can use the original if needed. XLSX excerpts require `python3`; PDF text and first-page previews use Poppler (`pdftotext` and `pdftoppm`). Scanned PDFs don't get OCR. Ask Pi to send a generated artifact: it sends the original file and, for supported images, PDFs, and Markdown reports, an inline preview when available.

This extension requires an existing Telegram bot, `flock`, and `fnox` backed by OpenBao. The token must be available as `PI_BUDDY_TELEGRAM_BOT_TOKEN`. Supply a private `telegram.json` in `~/Work/pi-buddy/state/` (or `$PI_BUDDY_STATE_DIR`) with the verified `allowedUserId`, `botId`, `botUsername` (no `@`), and `lastUpdateId` cursor. Pairing is deliberately not automatic: obtain the bot identity from Telegram's `getMe` and the owner ID and update cursor from a verified DM. Never put the token in `telegram.json`. Existing Pi Buddy installations can keep their private state unchanged.

## Optional: local Basic Memory

With Basic Memory installed and a `main` project configured, register its local MCP server:

```bash
pi mcp add basic-memory --exposure codemode -- basic-memory mcp --project main
```

Use the executable's absolute path if it isn't on Pi's `PATH`. If Code Mode isn't enabled, add `"+codemode"` to `defaultTools` in `~/.pi/agent/settings.json`, preserving any existing entries. Run `/reload`.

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
