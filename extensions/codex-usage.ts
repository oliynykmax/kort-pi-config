import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";

interface UsageWindow {
  usedPercent: number;
  windowDurationMins?: number | null;
  resetsAt?: number | null;
}

interface Bucket {
  limitId?: string | null;
  limitName?: string | null;
  primary?: UsageWindow | null;
  secondary?: UsageWindow | null;
}

interface Usage {
  rateLimits?: Bucket;
  rateLimitsByLimitId?: Record<string, Bucket | undefined> | null;
}

const dashboard = "https://chatgpt.com/codex/settings/usage";

function readUsage(cwd: string): Promise<Usage> {
  return new Promise((resolve, reject) => {
    // Use the active Codex CLI account. Don't handle OAuth tokens in Pi.
    const child = spawn("codex", ["app-server", "--listen", "stdio://"], {
      cwd,
      stdio: ["pipe", "pipe", "ignore"],
    });
    const lines = createInterface({ input: child.stdout });
    let done = false;
    const timer = setTimeout(() => finish(null, "Codex usage request timed out."), 12_000);

    function finish(usage: Usage | null, error?: string) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      lines.close();
      child.stdin.destroy();
      child.kill();
      if (usage) resolve(usage);
      else reject(new Error(error ?? "No quota data returned by Codex."));
    }

    function send(message: object) {
      child.stdin.write(`${JSON.stringify(message)}\n`);
    }

    child.on("error", (error: NodeJS.ErrnoException) => finish(null,
      error.code === "ENOENT" ? "Codex CLI was not found on PATH." : "Could not start Codex CLI."));
    child.on("close", () => finish(null, "Codex CLI exited before returning usage."));
    child.stdin.on("error", () => finish(null, "Could not communicate with Codex CLI."));
    lines.on("line", (line) => {
      let reply;
      try { reply = JSON.parse(line); } catch { return; }
      if (reply?.id === 1) {
        if (reply.error) return finish(null, "Could not initialize Codex CLI.");
        send({ method: "initialized" });
        send({ id: 2, method: "account/rateLimits/read", params: { excludeResetCreditDetails: true } });
      } else if (reply?.id === 2) {
        if (reply.error) return finish(null, "Codex couldn't return subscription usage. Check `codex login status` for the active account.");
        finish(reply.result ?? null);
      }
    });
    send({ id: 1, method: "initialize", params: { clientInfo: { name: "pi_usage", version: "1.0.0" }, capabilities: null } });
  });
}

function windowLabel(window: UsageWindow, fallback: string): string {
  const mins = window.windowDurationMins;
  if (!mins) return `${fallback} limit:`;
  if (mins === 7 * 1440) return "Weekly limit:";
  const duration = mins % 1440 === 0 ? `${mins / 1440}d` : mins % 60 === 0 ? `${mins / 60}h` : `${mins}m`;
  return `${duration} limit:`;
}

function formatWindow(window: UsageWindow, now: number): string {
  const left = Math.max(0, Math.min(100, 100 - window.usedPercent));
  const percent = left.toFixed(1).replace(/\.0$/, "");
  const width = 20;
  const filled = Math.round(left * width / 100);
  const meter = `[${"█".repeat(filled)}${"░".repeat(width - filled)}] ${percent}% left`;
  const resetAt = new Date((window.resetsAt ?? 0) * 1000);
  if (!(resetAt.getTime() > 0)) return `${meter} (reset time unavailable)`;

  const time = resetAt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const today = new Date(now);
  const sameDay = resetAt.toDateString() === today.toDateString();
  const date = sameDay ? "" : ` on ${resetAt.toLocaleDateString("en-GB", {
    day: "numeric", month: "short", ...(resetAt.getFullYear() !== today.getFullYear() ? { year: "numeric" } : {}),
  })}`;
  return `${meter} (resets ${time}${date})`;
}

function formatUsage(usage: Usage): string[] {
  const now = Date.now();
  const buckets = Object.entries(usage.rateLimitsByLimitId ?? {}).filter(([, bucket]) => bucket != null);
  if (!buckets.length && usage.rateLimits) buckets.push([usage.rateLimits.limitId ?? "codex", usage.rateLimits]);
  const rows = buckets.flatMap(([id, bucket]) => {
    const prefix = id === "codex" ? "" : `${(bucket?.limitName || id).replace(/[\x00-\x1f\x7f]/g, " ")} `;
    const windows = [[bucket?.primary, "Primary"], [bucket?.secondary, "Secondary"]] as const;
    return windows.flatMap(([window, fallback]) => window && Number.isFinite(window.usedPercent)
      ? [{ label: prefix + windowLabel(window, fallback), detail: formatWindow(window, now) }]
      : []);
  });
  const width = Math.max(0, ...rows.map(({ label }) => label.length));
  return rows.map(({ label, detail }) => `${label.padEnd(width)}  ${detail}`);
}

export default function (pi: ExtensionAPI) {
  pi.registerCommand("usage", {
    description: "Show live subscription limits for the active Codex CLI account",
    handler: async (_args, ctx) => {
      try {
        const lines = formatUsage(await readUsage(ctx.cwd));
        if (!lines.length) return ctx.ui.notify(`No Codex subscription quota windows were reported. ${dashboard}`, "warning");
        ctx.ui.notify(["Codex subscription usage (active Codex CLI account)", ...lines].join("\n"), "info");
      } catch (error) {
        ctx.ui.notify(`${error instanceof Error ? error.message : "Could not read Codex usage."} ${dashboard}`, "warning");
      }
    },
  });
}
