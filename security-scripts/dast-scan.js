/**
 * Non-Destructive Detection-Only DAST Scanner (Phase 4)
 * Supports any API URL via DAST_BASE_URL, or --start-next to safely spin up
 * Next.js locally inside a single command/process and tear it down in finally.
 */

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const net = require('net');

const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.resolve(ROOT_DIR, 'Vulnerability Test Results', '.cache');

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

async function waitForHttp(url, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.status > 0) return true;
    } catch {
      // retry
    }
    await sleep(400);
  }
  throw new Error(`Timed out waiting for DAST target at ${url}`);
}

async function probe(url, options = {}) {
  const res = await fetch(url, options);
  const text = await res.text();
  const headers = {};
  res.headers.forEach((v, k) => {
    headers[k.toLowerCase()] = v;
  });
  return {
    status: res.status,
    headers,
    bodySnippet: text.slice(0, 400),
  };
}

async function runDast() {
  const args = process.argv.slice(2);
  const startNext = args.includes('--start-next');
  let baseUrl = (process.env.DAST_BASE_URL || '').replace(/\/+$/, '');
  let serverProc = null;

  try {
    if (!baseUrl && startNext) {
      const webDir = path.join(ROOT_DIR, 'greenroute-web');
      const nextBin = path.join(webDir, 'node_modules', 'next', 'dist', 'bin', 'next');
      if (!fs.existsSync(nextBin)) {
        throw new Error(`Next.js binary not found at ${nextBin}`);
      }
      const port = await getFreePort();
      baseUrl = `http://127.0.0.1:${port}`;
      serverProc = spawn(process.execPath, [nextBin, 'start', '-H', '127.0.0.1', '-p', String(port)], {
        cwd: webDir,
        env: { ...process.env, NODE_ENV: 'production' },
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      await waitForHttp(`${baseUrl}/login`, 25000);
    }

    if (!baseUrl) {
      const skipped = {
        executed: false,
        reason: 'No DAST_BASE_URL provided and --start-next not passed.',
        checks: [],
      };
      fs.mkdirSync(OUT_DIR, { recursive: true });
      fs.writeFileSync(path.join(OUT_DIR, 'dast-findings.json'), JSON.stringify(skipped, null, 2));
      console.log('[DAST] Skipped (no target URL configured).');
      return skipped;
    }

    const checks = [];

    // 1. Security Headers Check on /login & /api/ai
    const loginProbe = await probe(`${baseUrl}/login`);
    const requiredHeaders = [
      'content-security-policy',
      'x-frame-options',
      'x-content-type-options',
      'referrer-policy',
      'permissions-policy',
      'strict-transport-security',
    ];
    const missingHeaders = requiredHeaders.filter((h) => !loginProbe.headers[h]);
    checks.push({
      id: 'DAST-HDR-01',
      name: 'HTTP Security Headers (/login)',
      endpoint: '/login',
      method: 'GET',
      status: loginProbe.status,
      vulnerable: missingHeaders.length > 0,
      severity: missingHeaders.length >= 4 ? 'Medium' : 'Low',
      detail: missingHeaders.length
        ? `Missing security headers: ${missingHeaders.join(', ')}`
        : 'All checked security headers present.',
    });

    // 2. Unauthenticated API access check (/api/ai & /api/gemini) - empty/validation vs missing auth
    for (const ep of ['/api/ai', '/api/gemini']) {
      const noTokenRes = await probe(`${baseUrl}${ep}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: 'Hello health probe' }),
      });
      checks.push({
        id: `DAST-AUTH-${ep.replace(/\W+/g, '').toUpperCase()}`,
        name: `Unauthenticated POST ${ep}`,
        endpoint: ep,
        method: 'POST',
        status: noTokenRes.status,
        vulnerable: noTokenRes.status !== 401 && noTokenRes.status !== 403,
        severity: 'High',
        detail: `Unauthenticated request returned HTTP ${noTokenRes.status} without 401/403 rejection. Body: ${noTokenRes.bodySnippet}`,
      });

      // Invalid/Malformed Bearer token check
      const badTokRes = await probe(`${baseUrl}${ep}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer invalid.jwt.signature',
        },
        body: JSON.stringify({}),
      });
      checks.push({
        id: `DAST-JWT-${ep.replace(/\W+/g, '').toUpperCase()}`,
        name: `Invalid JWT / Validation check ${ep}`,
        endpoint: ep,
        method: 'POST',
        status: badTokRes.status,
        vulnerable: badTokRes.status !== 401 && badTokRes.status !== 403,
        severity: 'High',
        detail: `Invalid Bearer token was not rejected with 401/403 (HTTP ${badTokRes.status}).`,
      });
    }

    // 3. CORS Pre-flight / Untrusted Origin check
    const corsProbe = await probe(`${baseUrl}/api/ai`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'https://untrusted-origin.example',
        'Access-Control-Request-Method': 'POST',
      },
    });
    const acao = corsProbe.headers['access-control-allow-origin'] || '';
    checks.push({
      id: 'DAST-CORS-01',
      name: 'CORS Preflight Reflection / Wildcard (/api/ai)',
      endpoint: '/api/ai',
      method: 'OPTIONS',
      status: corsProbe.status,
      vulnerable: acao === '*' || acao === 'https://untrusted-origin.example',
      severity: acao === '*' ? 'Medium' : 'Info',
      detail: acao
        ? `Access-Control-Allow-Origin returned "${acao}"`
        : `No wildcard/reflected ACAO header observed (status ${corsProbe.status}).`,
    });

    // 4. Malformed JSON / Error Leakage & Type Confusion (non-destructive)
    const badJsonProbe = await probe(`${baseUrl}/api/ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid-json',
    });
    checks.push({
      id: 'DAST-ERR-01',
      name: 'Malformed JSON Error Handling (/api/ai)',
      endpoint: '/api/ai',
      method: 'POST',
      status: badJsonProbe.status,
      vulnerable: badJsonProbe.status >= 500 || badJsonProbe.bodySnippet.includes('SyntaxError'),
      severity: 'Low',
      detail: `Malformed JSON returned HTTP ${badJsonProbe.status}: ${badJsonProbe.bodySnippet}`,
    });

    const typeConfusionProbe = await probe(`${baseUrl}/api/ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: { $ne: '' } }),
    });
    checks.push({
      id: 'DAST-VAL-01',
      name: 'Non-string / Object Type Confusion Check (/api/ai)',
      endpoint: '/api/ai',
      method: 'POST',
      status: typeConfusionProbe.status,
      vulnerable: typeConfusionProbe.status >= 500,
      severity: 'Low',
      detail: `Object payload returned HTTP ${typeConfusionProbe.status}: ${typeConfusionProbe.bodySnippet}`,
    });

    // 5. Rate Limiting Burst Detection (10 rapid invalid-empty non-cost requests)
    const rateStatuses = [];
    for (let i = 0; i < 10; i++) {
      const r = await probe(`${baseUrl}/api/ai`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: '' }),
      });
      rateStatuses.push(r.status);
    }
    const saw429 = rateStatuses.includes(429);
    checks.push({
      id: 'DAST-RATE-01',
      name: 'API Rate Limiting Check (10 rapid requests to /api/ai)',
      endpoint: '/api/ai',
      method: 'POST',
      status: rateStatuses[rateStatuses.length - 1],
      vulnerable: !saw429,
      severity: 'Medium',
      detail: saw429
        ? `Rate limiting active (429 observed in [${rateStatuses.join(', ')}]).`
        : `No HTTP 429 throttling observed across 10 rapid requests (statuses: [${rateStatuses.join(', ')}]).`,
    });

    // 6. Server-side Auth Guard Check on Protected App Routes
    for (const route of ['/dashboard', '/history', '/profile', '/settings']) {
      const res = await probe(`${baseUrl}${route}`, { redirect: 'manual' });
      checks.push({
        id: `DAST-SSR-${route.slice(1).toUpperCase()}`,
        name: `Unauthenticated SSR Guard Check (${route})`,
        endpoint: route,
        method: 'GET',
        status: res.status,
        vulnerable: res.status === 200,
        severity: 'Medium',
        detail:
          res.status === 200
            ? `Route returned HTTP 200 HTML shell unauthenticated (relies solely on client-side React useAuth redirect).`
            : `Route returned HTTP ${res.status}.`,
      });
    }

    const result = {
      executed: true,
      baseUrl,
      timestamp: new Date().toISOString(),
      totalChecks: checks.length,
      findingsCount: checks.filter((c) => c.vulnerable).length,
      checks,
    };

    fs.mkdirSync(OUT_DIR, { recursive: true });
    fs.writeFileSync(path.join(OUT_DIR, 'dast-findings.json'), JSON.stringify(result, null, 2));
    console.log(`[DAST] Completed ${checks.length} non-destructive checks against ${baseUrl}. Findings: ${result.findingsCount}`);
    return result;
  } finally {
    if (serverProc && serverProc.exitCode === null) {
      serverProc.kill('SIGTERM');
    }
  }
}

runDast().catch((err) => {
  console.error('[DAST] Error:', err);
  process.exit(1);
});
