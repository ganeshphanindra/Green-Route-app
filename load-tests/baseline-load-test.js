/**
 * GreenRoute Web — Baseline Load Test
 * 100 concurrent virtual users running continuously for 60 seconds
 * Reports Requests Per Second (RPS) and Response Time (Min, Avg, p95, Max).
 */

const fs = require('fs');
const path = require('path');
const net = require('net');
const { spawn } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');
const WEB_DIR = path.join(ROOT_DIR, 'greenroute-web');

const VIRTUAL_USERS = Number(process.env.VUS || 100);
const DURATION_MS = Number(process.env.DURATION_MS || 60000);

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : 3099;
      srv.close(() => resolve(port));
    });
    srv.on('error', reject);
  });
}

async function waitForHttp(url, timeoutMs = 25000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.status > 0) return true;
    } catch {
      // retry
    }
    await sleep(300);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function runBaselineLoadTest() {
  const nextBin = path.join(WEB_DIR, 'node_modules', 'next', 'dist', 'bin', 'next');
  if (!fs.existsSync(nextBin)) {
    throw new Error(`Next.js binary not found at ${nextBin}`);
  }

  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  let serverProc = null;

  try {
    serverProc = spawn(process.execPath, [nextBin, 'start', '-H', '127.0.0.1', '-p', String(port)], {
      cwd: WEB_DIR,
      env: { ...process.env, NODE_ENV: 'production' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    await waitForHttp(`${baseUrl}/login`, 25000);
    console.log(`Server ready at ${baseUrl}. Starting ${VIRTUAL_USERS} VUs for ${DURATION_MS / 1000}s...`);

    const latencies = [];
    let totalRequests = 0;
    let successCount = 0;
    let errorCount = 0;

    const endTime = Date.now() + DURATION_MS;
    const startTime = Date.now();

    const targets = [
      { path: '/login', method: 'GET' },
      { path: '/about', method: 'GET' },
      { path: '/api/ai', method: 'POST', body: JSON.stringify({ prompt: '' }) },
    ];

    async function virtualUser(vuId) {
      let idx = vuId % targets.length;
      while (Date.now() < endTime) {
        const target = targets[idx % targets.length];
        idx++;
        const t0 = performance.now();
        try {
          const res = await fetch(`${baseUrl}${target.path}`, {
            method: target.method,
            headers: target.body ? { 'Content-Type': 'application/json' } : undefined,
            body: target.body,
          });
          await res.arrayBuffer();
          const dt = performance.now() - t0;
          latencies.push(dt);
          totalRequests++;
          if (res.status < 500) successCount++;
          else errorCount++;
        } catch {
          const dt = performance.now() - t0;
          latencies.push(dt);
          totalRequests++;
          errorCount++;
        }
      }
    }

    await Promise.all(Array.from({ length: VIRTUAL_USERS }, (_, i) => virtualUser(i)));

    const actualSec = (Date.now() - startTime) / 1000;
    latencies.sort((a, b) => a - b);

    const minMs = latencies.length ? latencies[0] : 0;
    const maxMs = latencies.length ? latencies[latencies.length - 1] : 0;
    const avgMs = latencies.length ? latencies.reduce((s, v) => s + v, 0) / latencies.length : 0;
    const p95Ms = latencies.length ? latencies[Math.floor(latencies.length * 0.95)] : 0;
    const rps = totalRequests / actualSec;

    console.log('\n================ BASELINE LOAD TEST RESULTS ================');
    console.log(`Virtual Users      : ${VIRTUAL_USERS}`);
    console.log(`Duration           : ${actualSec.toFixed(2)}s`);
    console.log(`Total Requests     : ${totalRequests} (${successCount} OK, ${errorCount} Errors)`);
    console.log(`Requests/sec (RPS) : ${rps.toFixed(2)} req/sec`);
    console.log(`Response Time Min  : ${minMs.toFixed(2)} ms`);
    console.log(`Response Time Avg  : ${avgMs.toFixed(2)} ms`);
    console.log(`Response Time p95  : ${p95Ms.toFixed(2)} ms`);
    console.log(`Response Time Max  : ${maxMs.toFixed(2)} ms`);
    console.log('============================================================\n');
  } finally {
    if (serverProc && serverProc.exitCode === null) {
      serverProc.kill('SIGTERM');
    }
  }
}

runBaselineLoadTest().catch((err) => {
  console.error('Load test failed:', err);
  process.exit(1);
});
