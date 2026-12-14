// Pulling, pushing (through the Obsidian Git plugin) and watching the deploy on GitHub Actions.
import { App, Notice, requestUrl } from "obsidian";

type Commands = { commands: Record<string, { id: string; name: string }>; executeCommandById(id: string): boolean };
const commands = (app: App) => (app as unknown as { commands: Commands }).commands;

/** An Obsidian Git command, found by its name (its ids have changed between versions). */
function gitCommand(app: App, kind: "pull" | "sync"): string | null {
  const all = Object.values(commands(app).commands).filter(c => c.id.startsWith("obsidian-git:"));
  const name = (c: { name: string }) => c.name.replace(/^[^:]*:\s*/, "").toLowerCase();
  if (kind === "pull") return all.find(c => name(c) === "pull")?.id ?? null;
  const sync = all.find(c => name(c) === "commit-and-sync") ?? all.find(c => name(c) === "create backup")
    ?? all.find(c => /commit.*(sync|push)/.test(name(c)) && !/close|message|specific|staged/.test(name(c)))
    ?? all.find(c => name(c) === "push");
  return sync?.id ?? null;
}

/** quiet: say nothing when the Git plugin isn't there (the pull on start-up). */
export function runGit(app: App, kind: "pull" | "sync", quiet = false): boolean {
  const id = gitCommand(app, kind);
  if (!id) {
    if (!quiet) new Notice("The Git plugin isn't on. Settings → Community plugins → Git.");
    return false;
  }
  commands(app).executeCommandById(id);
  return true;
}

export interface Run { status: string; conclusion: string | null; url: string; created: number }

/** owner/name of the repo, from the vault's .git/config. */
export async function repoFromGit(app: App, root: string): Promise<string | null> {
  try {
    const config = await app.vault.adapter.read((root ? root + "/" : "") + ".git/config");
    const m = /\[remote "origin"\][^[]*?url\s*=\s*(\S+)/.exec(config);
    const r = m && /github\.com[:/]([^/\s]+\/[^/\s]+?)(?:\.git)?$/.exec(m[1]);
    return r ? r[1] : null;
  } catch { return null; }
}

export async function latestRun(repo: string, token: string): Promise<Run | null> {
  const res = await requestUrl({
    url: `https://api.github.com/repos/${repo}/actions/runs?branch=master&per_page=1`,
    headers: { Accept: "application/vnd.github+json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    throw: false,
  });
  if (res.status !== 200) throw new Error(res.status === 404 ? "GitHub can't see the repo: it may be private, so add a token in the settings." : `GitHub said ${res.status}.`);
  const run = res.json.workflow_runs?.[0];
  return run ? { status: run.status, conclusion: run.conclusion, url: run.html_url, created: Date.parse(run.created_at) } : null;
}

/** Shows the deploy in the status bar until it ends: running, done (tap: open the post) or failed (tap: open the run). */
export class DeployWatch {
  private timer: number | null = null;

  constructor(private bar: HTMLElement, private repo: () => Promise<string | null>, private token: () => string, private register: (id: number) => void) {
    bar.addClass("hs-deploy");
    bar.hide();
  }

  private set(text: string, cls: string, open?: string) {
    this.bar.show();
    this.bar.setText(text);
    this.bar.className = `status-bar-item hs-deploy ${cls}`;
    this.bar.onclick = open ? () => window.open(open) : null;
    this.bar.setAttr("aria-label", open ? "Tap to open" : "");
  }

  /** Watches the run started at or after `since` (ms). `then` is the post's address on the site. */
  async watch(since: number, then?: string) {
    if (this.timer !== null) window.clearInterval(this.timer);
    const repo = await this.repo();
    if (!repo) return new Notice("Can't tell which GitHub repo this is (no .git/config). Set it in the plugin's settings.");
    this.set("Deploy: waiting for GitHub…", "is-wait");
    const started = Date.now();
    const tick = async () => {
      try {
        const run = await latestRun(repo, this.token());
        if (!run || run.created < since - 90_000) {
          if (Date.now() - started > 3 * 60_000) { this.set("Deploy: no run started", "is-fail"); this.stop(); }
          return;
        }
        if (run.status !== "completed") return this.set("Deploy: building…", "is-wait", run.url);
        this.stop();
        if (run.conclusion === "success") {
          this.set(then ? "Deploy: live ✓ (tap to open)" : "Deploy: live ✓", "is-ok", then);
          new Notice(then ? "The site is updated. Tap the status bar to open the post." : "The site is updated.");
        } else {
          this.set(`Deploy: ${run.conclusion ?? "failed"} ✗ (tap for why)`, "is-fail", run.url);
          new Notice("The site's build failed. Tap the status bar to see why on GitHub.", 10000);
        }
      } catch (e) {
        this.set("Deploy: can't reach GitHub", "is-fail");
        this.stop();
        new Notice(String((e as Error).message ?? e));
      }
      if (Date.now() - started > 20 * 60_000) this.stop();
    };
    this.timer = window.setInterval(tick, 15_000);
    this.register(this.timer);
    window.setTimeout(tick, 8_000);
  }

  stop() {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
  }
}
