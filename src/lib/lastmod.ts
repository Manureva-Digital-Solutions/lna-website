import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

/**
 * Latest commit that touched any of `paths` (files or directories).
 * Falls back to the newest file mtime only when git is unavailable, so a
 * fresh checkout does not stamp every page with "now".
 */
export function lastModified(paths: string[]): Date | null {
  const existing = paths.filter((rel) => fs.existsSync(path.join(ROOT, rel)));
  if (existing.length === 0) return null;

  try {
    const out = execFileSync(
      "git",
      ["log", "-1", "--format=%cI", "--", ...existing],
      {
        cwd: ROOT,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }
    ).trim();
    if (out) {
      const date = new Date(out);
      if (!Number.isNaN(date.getTime())) return date;
    }
  } catch {
    // No git metadata (exported tree, or git not installed). Use mtimes.
  }

  let latest = 0;
  for (const rel of existing) {
    const stamp = newestMtime(path.join(ROOT, rel));
    if (stamp > latest) latest = stamp;
  }
  return latest > 0 ? new Date(latest) : null;
}

function newestMtime(target: string): number {
  const stat = fs.statSync(target);
  if (stat.isFile()) return stat.mtimeMs;
  let latest = stat.mtimeMs;
  for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const stamp = newestMtime(path.join(target, entry.name));
    if (stamp > latest) latest = stamp;
  }
  return latest;
}
