# GreenRoute Security Automation & Report Generator

This folder contains modular, framework-agnostic security scanning and report-generation scripts used locally and in `.github/workflows/security-review.yml`.

## Scripts

| Script | Phase | Purpose |
| --- | --- | --- |
| `discover-backend.js` | Phase 1 & 2 | Detects frameworks/languages/BaaS/DBs and builds the API & route inventory (`Vulnerability Test Results/.cache/inventory.json`). |
| `sast-scan.js` | Phase 3 | Runs source-code static checks for Auth, IDOR/Firestore Rules, Secrets, XSS, File Uploads, Security Headers, Manifest hardening, and Logging. Supports `--fail-on-critical`. |
| `dep-scan.js` | Phase 5 | Audits `npm` dependencies (`npm audit --json`, `npm outdated --json`), checks Gradle dependencies, and detects external security CLIs (`semgrep`, `trivy`, `gitleaks`, `dependency-check`). Supports `--fail-on-critical`. |
| `dast-scan.js` | Phase 4 | Executes non-destructive detection-only HTTP probes (headers, unauthenticated API access, invalid JWT, CORS, rate-limit burst, type confusion, SSR auth check). Supports `DAST_BASE_URL` or `--start-next`. |
| `generate-security-reports.js` | Phase 6–8 | Outputs all Markdown and Excel deliverables into `Vulnerability Test Results/`. |

## Prerequisites & Local Setup

```bash
cd security-scripts
npm install
```

### Run Complete Pipeline Locally (PowerShell / Bash)

```powershell
Set-Location 'c:\PDD ganesh\security-scripts'
node discover-backend.js
node sast-scan.js
node dep-scan.js
node dast-scan.js --start-next
node generate-security-reports.js
```

To target an external deployed staging URL instead of starting Next.js locally:

```powershell
$env:DAST_BASE_URL = 'https://staging.example.com'
node dast-scan.js
```

## Outputs (`Vulnerability Test Results/`)
- `security-review.md` — Full backend discovery, API inventory, DAST results, detailed findings, and remediation guide.
- `executive-summary.md` — High-level scorecard, Critical/High/Medium/Low totals, top 3 risks, and `/100` score.
- `dependency-report.md` — Scanner matrix, CVE/GHSA advisories, outdated packages, and Gradle inventory.
- `endpoint-inventory.xlsx` & `findings.xlsx` — Multi-sheet Excel workbooks (`Security Findings`, `Endpoint Inventory`, `Dependency Vulnerabilities`, `Risk Summary`).

## CI/CD Integration
`.github/workflows/security-review.yml` runs on `push`, `pull_request`, and `workflow_dispatch`, integrates Semgrep, Gitleaks, Trivy, Dependency Review, and these scripts, uploads artifacts, posts to `$GITHUB_STEP_SUMMARY`, and **fails only if Critical vulnerabilities > 0**.
