import { existsSync } from 'node:fs';
import { execSync, spawn } from 'node:child_process';
import path from 'node:path';

const rootDir = process.cwd();
const FRONTEND_PORT = 7000;
const BACKEND_PORT = Number(process.env.PORT || 4000);
const FRONTEND_URL = `http://localhost:${FRONTEND_PORT}`;
const BACKEND_URL = `http://localhost:${BACKEND_PORT}/graphql`;

function detectPackageManager() {
  const candidates = ['pnpm', 'npm', 'yarn', 'bun'];
  for (const pm of candidates) {
    try {
      execSync(`${pm} --version`, { stdio: 'ignore' });
      return pm;
    } catch {
      // try next
    }
  }
  return null;
}

function ensureInstalled(pm, label, dir) {
  const nmPath = path.join(dir, 'node_modules');
  if (!existsSync(nmPath)) {
    console.log(`[PulseOps] Installing ${label} dependencies with ${pm}...`);
    execSync(`${pm} install`, { cwd: dir, stdio: 'inherit' });
  }
}

async function waitForHttp(url, timeoutMs = 60000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      await fetch(url);
      return true;
    } catch {
      await new Promise((r) => setTimeout(r, 400));
    }
  }
  return false;
}

function openBrowser(url) {
  const platform = process.platform;
  const cmd =
    platform === 'darwin'
      ? `open "${url}"`
      : platform === 'win32'
        ? `cmd /c start "" "${url}"`
        : `xdg-open "${url}"`;

  try {
    execSync(cmd, { stdio: 'ignore' });
  } catch {
    console.log(`[PulseOps] Open ${url} in your browser.`);
  }
}

async function main() {
  const pm = detectPackageManager();
  if (!pm) {
    console.error(
      '[PulseOps] No Node package manager found (checked pnpm, npm, yarn, bun). Please install Node.js (https://nodejs.org) which includes npm.',
    );
    process.exit(1);
  }

  ensureInstalled(pm, 'root', rootDir);
  ensureInstalled(pm, 'backend', path.join(rootDir, 'backend'));
  ensureInstalled(pm, 'frontend', path.join(rootDir, 'frontend'));

  console.log(`[PulseOps] Starting backend API and frontend dev server using ${pm}...`);

  const child = spawn(pm, ['run', 'dev'], {
    cwd: rootDir,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });

  const shutdown = () => {
    if (!child.killed) {
      child.kill('SIGINT');
    }
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  const [apiReady, webReady] = await Promise.all([
    waitForHttp(BACKEND_URL),
    waitForHttp(FRONTEND_URL),
  ]);

  if (apiReady && webReady) {
    console.log(`[PulseOps] Ready! Opening ${FRONTEND_URL} in your browser...`);
    openBrowser(FRONTEND_URL);
  } else {
    console.log(`[PulseOps] Timed out waiting for servers — open ${FRONTEND_URL} manually.`);
  }

  child.on('exit', (code) => {
    process.exit(code ?? 0);
  });
}

main();
