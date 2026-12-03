import { execSync } from 'node:child_process';

function git(cmd: string): string | null {
  try {
    return execSync(`git ${cmd}`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() || null;
  } catch {
    return null;
  }
}

/** Facts captured once at build time and printed in the footer, neofetch and status panes. */
export const build = {
  time: new Date().toISOString(),
  commit: git('rev-parse --short HEAD') ?? 'uncommitted',
};
