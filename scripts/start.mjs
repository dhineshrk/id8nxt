import { existsSync } from 'node:fs';
import { execSync, spawn } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';

const rootDir = process.cwd();
const FRONTEND_PORT = 7000;
const BACKEND_PORT = Number(process.env.PORT || 4000);
const FRONTEND_URL = `http://localhost:${FRONTEND_PORT}`;

function ensureInstalled(label, dir) {
  const nmPath = path.join(dir, 'node_modules');
  if (!existsSync(nmPath)) {
    console.log(`[PulseOps] Installing ${label} dependencies...`);
    execSync('npm install', { cwd: dir, stdio: 'inherit' });
  }
}

function waitForPort(port, timeoutMs = 45000) {
  const start = Date.now();
  return new Promise((resolve) => {
    const attempt = () => {
      const socket = net.createConnection({ port, host: '127.0.0.1' });
      socket.once('connect', () => {
        socket.end();
        resolve(true);
      });
      socket.once('error', () => {
        socket.destroy();
        if (Date.now() - start >= timeoutMs) {
          resolve(false);
        } else {
          setTimeout(attempt, 400);
        }
      });
    };
    attempt();
  });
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
  ensureInstalled('root', rootDir);
  ensureInstalled('backend', path.join(rootDir, 'backend'));
  ensureInstalled('frontend', path.join(rootDir, 'frontend'));

  console.log('[PulseOps] Starting backend API and frontend dev server...');

  const child = spawn('npm', ['run', 'dev'], {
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
    waitForPort(BACKEND_PORT),
    waitForPort(FRONTEND_PORT),
  ]);

  if (apiReady && webReady) {
    console.log(`[PulseOps] Ready! Opening ${FRONTEND_URL} in your browser...`);
    openBrowser(FRONTEND_URL);
  } else {
    console.log(`[PulseOps] Servers starting — open ${FRONTEND_URL} once ready.`);
  }

  child.on('exit', (code) => {
    process.exit(code ?? 0);
  });
}

main();
