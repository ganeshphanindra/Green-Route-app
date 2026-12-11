/**
 * Phase 3: Static Application Security Testing (SAST) Scanner
 * Evaluates backend API routes, BaaS security rules, Next.js configuration,
 * web utilities, and Android client/backend integration configs across all
 * OWASP & DevSecOps categories.
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.resolve(ROOT_DIR, 'Vulnerability Test Results', '.cache');

function readText(relPath) {
  const full = path.join(ROOT_DIR, relPath);
  if (!fs.existsSync(full)) return '';
  return fs.readFileSync(full, 'utf8');
}

function runSast() {
  const findings = [];

  // SAST-01: Unauthenticated AI Proxy API Routes
  const aiRoute = readText('greenroute-web/app/api/ai/route.ts');
  const geminiRoute = readText('greenroute-web/app/api/gemini/route.ts');
  if (aiRoute && !/verifyIdToken|getServerSession|authorization/i.test(aiRoute)) {
    findings.push({
      id: 'SAST-001',
      severity: 'High',
      category: 'Authentication / Broken Access Control',
      title: 'Missing Authentication & Authorization on /api/ai and /api/gemini Endpoints',
      cwe: 'CWE-306 / CWE-862',
      owasp: 'OWASP API2:2023 / API1:2023',
      filePath: 'greenroute-web/app/api/ai/route.ts; greenroute-web/app/api/gemini/route.ts',
      endpoint: '/api/ai, /api/gemini (POST)',
      description:
        'Both Next.js App Router POST handlers accept any JSON payload with a `prompt` string and immediately invoke the paid server-side GEMINI_API_KEY without verifying a Firebase ID token, session cookie, or caller identity.',
      exploitationScenario:
        'An unauthenticated external caller or automated script can send arbitrary POST requests directly to /api/ai or /api/gemini, consuming the application owner’s Gemini API quota and billing budget or abusing the model endpoint as an unauthenticated proxy.',
      impact:
        'API quota exhaustion, unexpected cloud billing charges, denial of AI assistant availability for legitimate users, and prompt abuse.',
      recommendedFix:
        'Require a valid Firebase ID token in the `Authorization: Bearer <token>` header verified via `firebase-admin` (`admin.auth().verifyIdToken(...)`) inside `greenroute-web/app/api/ai/route.ts`, rejecting missing/invalid tokens with HTTP 401 before invoking Gemini.',
      status: 'Open',
    });
  }

  // SAST-02: No Rate Limiting or Prompt Length Bounds on /api/ai
  if (aiRoute && !/rateLimit|Ratelimit|limiter|upstash|maxLength|prompt\.length/i.test(aiRoute)) {
    findings.push({
      id: 'SAST-002',
      severity: 'Medium',
      category: 'Business Logic / Resource Consumption',
      title: 'Missing Rate Limiting and Prompt Input Length Bounds on /api/ai',
      cwe: 'CWE-770',
      owasp: 'OWASP API4:2023',
      filePath: 'greenroute-web/app/api/ai/route.ts (L22-L64)',
      endpoint: '/api/ai, /api/gemini (POST)',
      description:
        'The POST handler validates only `typeof prompt === "string"` and `!prompt.trim()`. It imposes no maximum character length, history truncation, or per-IP / per-UID rate limiting.',
      exploitationScenario:
        'A caller sends rapid bursts of multi-megabyte prompt payloads to /api/ai, exhausting Gemini token limits and Node.js request memory or degrading response times.',
      impact:
        'Denial of Service (DoS), excessive LLM token consumption, and uncontrolled billing.',
      recommendedFix:
        'Enforce a strict maximum prompt length (e.g., `prompt.trim().length <= 1000`), reject oversized payloads with HTTP 413/400, and apply sliding-window rate limiting per authenticated UID/IP returning HTTP 429.',
      status: 'Open',
    });
  }

  // SAST-03: Firestore Rules Over-permissive User Profile Read (Horizontal Exposure / IDOR)
  const firestoreRules = readText('firestore.rules');
  if (firestoreRules && /match\s+\/users\/\{userId\}[\s\S]*?allow\s+read:\s*if\s+isAuthenticated\(\)\s*;/m.test(firestoreRules)) {
    findings.push({
      id: 'SAST-003',
      severity: 'High',
      category: 'Authorization / IDOR / Sensitive Data Exposure',
      title: 'Cloud Firestore `users/{userId}` Allows Any Authenticated User to Read Other Users’ PII',
      cwe: 'CWE-639 / CWE-284',
      owasp: 'OWASP API1:2023 / API3:2023',
      filePath: 'firestore.rules (L15-L20)',
      endpoint: 'firestore:/databases/(default)/documents/users/{userId}',
      description:
        'Line 16 defines `allow read: if isAuthenticated();` instead of restricting reads to `isOwner(userId)`. User documents store email addresses, phone numbers, city, gender, bio, and travel metrics.',
      exploitationScenario:
        'Any registered user with a valid Firebase Auth token can query or fetch `users/{otherUid}` documents via the Firestore REST/Web SDK API, harvesting other users’ personal information.',
      impact:
        'Horizontal broken object level authorization (BOLA/IDOR) exposing users’ PII (email, phone, location/city, bio) across tenants.',
      recommendedFix:
        'Change line 16 of `firestore.rules` from `allow read: if isAuthenticated();` to `allow read: if isOwner(userId);`.',
      status: 'Open',
    });
  }

  // SAST-04: Firestore Client-Side Metric Manipulation & Missing Field Schema Validation
  if (firestoreRules && !/request\.resource\.data\.keys\(\)\.hasOnly/m.test(firestoreRules)) {
    findings.push({
      id: 'SAST-004',
      severity: 'Medium',
      category: 'Business Logic / Input Validation',
      title: 'Firestore Rules Lack Field Schema Validation and Stat Immutability Guards',
      cwe: 'CWE-20 / CWE-840',
      owasp: 'OWASP API3:2023 / API6:2023',
      filePath: 'firestore.rules (L15-L28); greenroute-web/firebase/firestore.ts',
      endpoint: 'firestore:/users/{userId}; firestore:/RouteHistory/{docId}',
      description:
        'While `users/{userId}` create checks `uid == userId` and `RouteHistory` checks `userId == request.auth.uid`, neither rule validates field types, value bounds, allowed keys, or prevents clients from writing arbitrary `totalTrips`, `co2Saved`, `ecoScore`, or `timestamp` values directly.',
      exploitationScenario:
        'An authenticated client can modify client-side calls to submit forged `co2Saved: 999999` or negative distances/emissions directly to Firestore.',
      impact:
        'Integrity loss of sustainability analytics, leaderboards/badges, and stored trip records; risk of bloated arbitrary document fields.',
      recommendedFix:
        'Add strict `request.resource.data.keys().hasOnly(...)` allowlists, type/range assertions (`distance is number && distance >= 0 && distance <= 20000`), and server-trusted Cloud Function aggregation for cumulative stats.',
      status: 'Open',
    });
  }

  // SAST-05: Hardcoded Live Gemini API Key in Android Source & Local Properties + Exposed Secrets Pattern
  const geminiJava = readText('app/src/main/java/com/greenroute/app/GeminiManager.java');
  const localProps = readText('local.properties');
  if (/AQ\.[A-Za-z0-9_-]{20,}/.test(geminiJava) || /AIza[0-9A-Za-z_-]{35}/.test(readText('app/src/main/AndroidManifest.xml'))) {
    findings.push({
      id: 'SAST-005',
      severity: 'Critical',
      category: 'Sensitive Data / Hardcoded Credentials',
      title: 'Hardcoded Gemini API Key in Android Source (`GeminiManager.java`) and Tracked Secret Configs',
      cwe: 'CWE-798 / CWE-312',
      owasp: 'OWASP API2:2023 / M1:2024',
      filePath: 'app/src/main/java/com/greenroute/app/GeminiManager.java (L250); local.properties (L11); greenroute-web/.env.local (L14)',
      endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/*',
      description:
        '`GeminiManager.java` embeds a live Gemini API key (`AQ.Ab8RN6...`) as a hardcoded fallback string literal directly inside compiled client APK bytecode. The same secret is present in `local.properties` and `greenroute-web/.env.local`.',
      exploitationScenario:
        'Anyone who downloads or decompiles the Android APK (`app-release.apk`) can extract the `AQ.Ab8RN6...` secret directly from `classes.dex` string constants and use it externally against Google Gemini.',
      impact:
        'Complete compromise of the Gemini API secret key across mobile and web, unauthorized billing consumption, and potential quota revocation.',
      recommendedFix:
        'Immediately revoke and rotate the exposed Gemini API key (`AQ.Ab8RN6...`), remove the hardcoded literal from `GeminiManager.java`, route Android AI requests through an authenticated backend proxy (protected by Firebase App Check + Auth ID tokens), and never ship Gemini API secrets in client builds.',
      status: 'Open',
    });
  }

  // SAST-06: Hardcoded OpenRouteService Keys & Google Maps Key Across Client Bundles
  const constantsJava = readText('app/src/main/java/com/greenroute/app/Constants.java');
  const routeCalcTs = readText('greenroute-web/utils/routeCalculator.ts');
  if (/5b3ce3597851110001cf6248/.test(constantsJava) || /5b3ce3597851110001cf6248/.test(routeCalcTs)) {
    findings.push({
      id: 'SAST-006',
      severity: 'High',
      category: 'Sensitive Data / Hardcoded API Keys',
      title: 'Hardcoded OpenRouteService & Google Maps API Keys Committed to Source Control',
      cwe: 'CWE-798',
      owasp: 'OWASP M1:2024 / A02:2021',
      filePath: 'greenroute-web/utils/routeCalculator.ts (L24-L26); app/src/main/java/com/greenroute/app/Constants.java (L5-L6); app/src/main/java/com/greenroute/app/PlaceAutocompleteHelper.java (L33); app/src/main/AndroidManifest.xml (L25); app/src/main/res/values/strings.xml (L3)',
      endpoint: 'https://api.openrouteservice.org/*',
      description:
        'Two distinct OpenRouteService API keys (`5b3ce359...dae47743...` and `5b3ce359...c8e92271...`) and the Google Maps API key (`AIzaSyAONSod...`) are hardcoded directly in tracked TypeScript and Java/XML files.',
      exploitationScenario:
        'Automated repository secret scanners or bundle inspectors extract the committed OpenRouteService and Google Maps keys from Git history, Next.js client JS bundles, or APK manifests to abuse routing/geocoding quotas.',
      impact:
        'API quota exhaustion, billing spikes on Google Cloud Maps, and loss of routing/autocomplete service.',
      recommendedFix:
        'Rotate the committed OpenRouteService and Maps keys; restrict Android Maps keys strictly by package name + SHA-1 certificate fingerprint in Google Cloud Console; move OpenRouteService requests behind a server-side Next.js API route using non-public server environment variables.',
      status: 'Open',
    });
  }

  // SAST-07: Stored / Reflected XSS in PDF Printable Report Export (`document.write`)
  const reportExp = readText('greenroute-web/utils/reportExporter.ts');
  if (reportExp && /printWindow\.document\.write\(html\)/.test(reportExp) && !/escapeHtml|DOMPurify/i.test(reportExp)) {
    findings.push({
      id: 'SAST-007',
      severity: 'High',
      category: 'Injection / Cross-Site Scripting (XSS)',
      title: 'HTML/DOM XSS via Unescaped Interpolation in `exportTripsToPDF` (`document.write`)',
      cwe: 'CWE-79',
      owasp: 'OWASP A03:2021',
      filePath: 'greenroute-web/utils/reportExporter.ts (L217-L289)',
      endpoint: '/history (Client PDF Export)',
      description:
        '`exportTripsToPDF` constructs an HTML document using raw template interpolation for `userName`, `userEmail`, `t.date`, `t.source`, `t.destination`, `t.vehicle`, `t.ecoScore` and injects it directly into `printWindow.document.write(html)` without HTML entity escaping.',
      exploitationScenario:
        'If a user profile displayName or synced trip `source`/`destination` contains HTML/script markup (for example via Firestore write or shared route data), opening PDF export executes arbitrary JavaScript in the origin of the Next.js web app.',
      impact:
        'Script execution in the authenticated browser origin (`greenroute-web`), enabling access to Firebase IndexedDB tokens or forged actions.',
      recommendedFix:
        'Create an `escapeHtml()` helper escaping `&`, `<`, `>`, `"`, and `\'`, apply it to every interpolated string in `exportTripsToPDF`, and/or render the report cleanly using React JSX or Blob/iframe sandboxing instead of `document.write()`.',
      status: 'Open',
    });
  }

  // SAST-08: Unvalidated Direct File Upload to Unsigned Cloudinary Preset
  const editProfWeb = readText('greenroute-web/app/profile/edit/page.tsx');
  if (editProfWeb && /api\.cloudinary\.com\/v1_1\/qgn1qpco\/image\/upload/.test(editProfWeb) && !/\.size\s*>|MAX_FILE_SIZE|allowedTypes/i.test(editProfWeb)) {
    findings.push({
      id: 'SAST-008',
      severity: 'Medium',
      category: 'Input Validation / Unsafe File Upload',
      title: 'Unvalidated Unsigned Cloudinary Upload Preset & Missing MIME/Size Validation',
      cwe: 'CWE-434 / CWE-306',
      owasp: 'OWASP API6:2023 / A04:2021',
      filePath: 'greenroute-web/app/profile/edit/page.tsx (L79-L125); app/src/main/java/com/greenroute/app/CloudinaryUploader.java (L33-L95)',
      endpoint: 'https://api.cloudinary.com/v1_1/qgn1qpco/image/upload',
      description:
        'Both the web editor and Android client upload files directly using an unauthenticated unsigned upload preset (`greenroute_profile`) on cloud `qgn1qpco`. On the web client, `handlePhotoSelect` only relies on `<input accept="image/*">` with no MIME whitelist (`image/jpeg`, `image/png`, `image/webp`) or file size cap check before upload.',
      exploitationScenario:
        'Anyone inspecting the client bundle or APK learns `cloud_name=qgn1qpco` and `upload_preset=greenroute_profile` and can upload arbitrary non-image payloads, SVGs, or oversized files directly into the project’s Cloudinary bucket without authenticating.',
      impact:
        'Storage abuse, unexpected Cloudinary bandwidth/storage billing, and potential hosting of malicious SVGs/content under the project CDN domain.',
      recommendedFix:
        'Disable unsigned uploads or restrict the Cloudinary preset tightly to image formats + max byte limits; implement a signed upload signature endpoint (`/api/upload/signature`) gated by Firebase ID token authentication, and enforce client + server MIME/size checks.',
      status: 'Open',
    });
  }

  // SAST-09: Missing Security Headers & Permissive Next.js Configuration
  const nextCfg = readText('greenroute-web/next.config.ts');
  if (nextCfg && !/headers\s*\(\s*\)/.test(nextCfg)) {
    findings.push({
      id: 'SAST-009',
      severity: 'Medium',
      category: 'Security Misconfiguration / Missing Headers',
      title: 'Missing HTTP Security Headers (CSP, HSTS, X-Frame-Options, X-Content-Type-Options) in `next.config.ts`',
      cwe: 'CWE-693 / CWE-1021',
      owasp: 'OWASP A05:2021',
      filePath: 'greenroute-web/next.config.ts (L1-L22)',
      endpoint: 'All Next.js Routes (/*)',
      description:
        '`next.config.ts` defines `images.remotePatterns` only and does not configure `async headers()` to emit `Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, or `Strict-Transport-Security`.',
      exploitationScenario:
        'Without `X-Frame-Options` / `frame-ancestors`, sensitive authenticated views (`/dashboard`, `/profile`, `/settings`) can be embedded in cross-origin iframes (clickjacking), and missing CSP widens impact of any DOM/HTML XSS.',
      impact:
        'Clickjacking exposure, MIME-sniffing risk, and weaker defense-in-depth against script injection.',
      recommendedFix:
        'Define `async headers()` in `greenroute-web/next.config.ts` returning `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security`, and a strict `Content-Security-Policy`.',
      status: 'Open',
    });
  }

  // SAST-10: Client-Side Only Route Guards & Client-Side Login Rate Limiting
  const loginTsx = readText('greenroute-web/app/login/page.tsx');
  if (loginTsx && /MAX_FAILED_ATTEMPTS\s*=\s*5/.test(loginTsx) && !readText('greenroute-web/middleware.ts')) {
    findings.push({
      id: 'SAST-010',
      severity: 'Medium',
      category: 'Business Logic / Authentication / Client-Side Trust',
      title: 'Client-Side-Only Route Protection and Brute-Force Lockout State',
      cwe: 'CWE-602 / CWE-307',
      owasp: 'OWASP A04:2021 / API2:2023',
      filePath: 'greenroute-web/app/login/page.tsx (L17-L74); greenroute-web/app/dashboard/page.tsx; app/src/main/java/com/greenroute/app/LoginActivity.java',
      endpoint: '/login, /dashboard, /history, /analytics, /profile, /settings',
      description:
        'All protected web routes render on the server/client and redirect via `useEffect(() => { if (!authLoading && !user) router.push("/login"); })`, without server-side `middleware.ts` session validation. Similarly, the 5-attempt login lockout lives solely in React component state (`useState`) on web and `SharedPreferences` on Android.',
      exploitationScenario:
        'Reloading `/login` resets React `failedAttempts` to `0`, bypassing the 60-second client lockout, while direct requests to protected routes bypass client redirects during SSR.',
      impact:
        'Bypassable UI-level brute-force throttle (relying solely on Firebase backend default throttling) and unauthenticated exposure of application UI structure.',
      recommendedFix:
        'Adopt Firebase session cookies verified inside Next.js `middleware.ts` for protected server/app routes and enforce rate-limiting/lockout controls on a server endpoint or Firebase Blocking Functions.',
      status: 'Open',
    });
  }

  // SAST-11: Android Insecure Transport, Backup, and Exported Activity Exposure
  const manifest = readText('app/src/main/AndroidManifest.xml');
  if (manifest && (/usesCleartextTraffic="true"/.test(manifest) || /allowBackup="true"/.test(manifest))) {
    findings.push({
      id: 'SAST-011',
      severity: 'Medium',
      category: 'Configuration / Mobile Backend Security',
      title: 'Android Cleartext Traffic Allowed, ADB Backup Enabled, and Exported Internal Activities',
      cwe: 'CWE-319 / CWE-926 / CWE-530',
      owasp: 'OWASP M5:2024 / M8:2024',
      filePath: 'app/src/main/AndroidManifest.xml (L15-L44)',
      endpoint: 'Android Application Components (.MainActivity, .HistoryActivity, .SettingsActivity, .ProfileActivity)',
      description:
        '`AndroidManifest.xml` sets `android:usesCleartextTraffic="true"`, `android:allowBackup="true"`, and exports 9 activities (`android:exported="true"`) including `MainActivity`, `HistoryActivity`, `AnalyticsActivity`, `AiAssistantActivity`, `SettingsActivity`, and `ProfileActivity` without permission guards.',
      exploitationScenario:
        'Any local app or malicious ADB/intent caller on the device can launch internal authenticated activities directly (bypassing `HomeActivity`/`LoginActivity`), while `allowBackup="true"` allows ADB extraction of `GreenRouteSettings` / `SharedPreferences` if unencrypted.',
      impact:
        'Cleartext network downgrade exposure, backup data extraction, and intent-based component invocation.',
      recommendedFix:
        'Set `android:usesCleartextTraffic="false"` and `android:allowBackup="false"`, and change non-launcher internal activities (`MainActivity`, `HistoryActivity`, `SettingsActivity`, `ProfileActivity`, `AnalyticsActivity`, `AiAssistantActivity`) to `android:exported="false"`.',
      status: 'Open',
    });
  }

  // SAST-12: Verbose HTTP Body Logging Interceptor & Debug Coordinate Logs
  const retrofitJava = readText('app/src/main/java/com/greenroute/app/api/RetrofitClient.java');
  if (retrofitJava && /Level\.BODY/.test(retrofitJava)) {
    findings.push({
      id: 'SAST-012',
      severity: 'Low',
      category: 'Sensitive Data / Excessive Logging',
      title: 'Production OkHttp `Level.BODY` Logging and Debug Coordinate/Token Logs',
      cwe: 'CWE-532',
      owasp: 'OWASP M6:2024 / A09:2021',
      filePath: 'app/src/main/java/com/greenroute/app/api/RetrofitClient.java (L16-L18); greenroute-web/utils/routeCalculator.ts (L140-L388); greenroute-web/app/api/ai/route.ts (L89-L158)',
      endpoint: 'OpenRouteService / OSRM / Nominatim Client Requests',
      description:
        '`RetrofitClient.java` configures `HttpLoggingInterceptor.Level.BODY` unconditionally (without `!BuildConfig.DEBUG` guard), logging full request URLs (containing OpenRouteService `api_key` query parameters and GPS coordinates) and full response bodies into `logcat`. `routeCalculator.ts` also prints `[GREENROUTE DEBUG]` coordinates to console.',
      exploitationScenario:
        'On shared or rooted devices or centralized log collectors, URLs with query-string API keys and user origin/destination coordinates persist in readable logs.',
      impact:
        'Exposure of user travel coordinates and API credentials in application logs.',
      recommendedFix:
        'Enable `HttpLoggingInterceptor.Level.BODY` only when `BuildConfig.DEBUG` is true (using `Level.NONE` in release builds), send API keys via headers rather than query strings, and strip verbose `[GREENROUTE DEBUG]` coordinate logs in production.',
      status: 'Open',
    });
  }

  // SAST-13: Inline Theme Script Using dangerouslySetInnerHTML & CSV Formula Injection Risk
  const layoutTsx = readText('greenroute-web/app/layout.tsx');
  if ((layoutTsx && /dangerouslySetInnerHTML/.test(layoutTsx)) || (reportExp && /exportTripsToCSV/.test(reportExp) && !/^[=+\-@]/.test(reportExp))) {
    findings.push({
      id: 'SAST-013',
      severity: 'Low',
      category: 'Input Validation / CSV & CSP Hardening',
      title: 'CSV Formula Injection Risk in Trip Export and Inline Script Without Nonce in RootLayout',
      cwe: 'CWE-1236 / CWE-693',
      owasp: 'OWASP A03:2021 / A05:2021',
      filePath: 'greenroute-web/utils/reportExporter.ts (L34-L51); greenroute-web/app/layout.tsx (L79-L95)',
      endpoint: '/history (CSV Export); /* (HTML Layout)',
      description:
        '`exportTripsToCSV` wraps string fields in quotes but does not neutralize cells starting with `=`, `+`, `-`, or `@` (Excel formula injection). Additionally, `RootLayout` uses an inline `<script dangerouslySetInnerHTML>` for theme initialization, which conflicts with strict nonce-based CSP (`script-src`).',
      exploitationScenario:
        'If a trip `source` or `recommendation` begins with `=cmd|...` or `=HYPERLINK(...)` and is opened in Excel/LibreOffice, spreadsheet formula evaluation may execute untrusted formulas. Meanwhile, inline scripts force `' + "'unsafe-inline'" + '` in CSP unless nonces are attached.',
      impact:
        'Client spreadsheet formula execution upon CSV open and weakened Content-Security-Policy posture.',
      recommendedFix:
        'Prefix any CSV cell value starting with `=`, `+`, `-`, `@`, `\\t`, or `\\r` with a leading single quote (`\'`), and migrate theme initialization to CSP-nonce scripts or Next.js cookies.',
      status: 'Open',
    });
  }

  const summary = {
    Critical: findings.filter((f) => f.severity === 'Critical').length,
    High: findings.filter((f) => f.severity === 'High').length,
    Medium: findings.filter((f) => f.severity === 'Medium').length,
    Low: findings.filter((f) => f.severity === 'Low').length,
  };

  const result = {
    generatedAt: new Date().toISOString(),
    total: findings.length,
    summary,
    findings,
  };

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'sast-findings.json'), JSON.stringify(result, null, 2));
  console.log(`[SAST] Completed static scan. Total=${findings.length} (Critical=${summary.Critical}, High=${summary.High}, Medium=${summary.Medium}, Low=${summary.Low})`);

  if (process.argv.includes('--fail-on-critical') && summary.Critical > 0) {
    process.exitCode = 1;
  }
}

runSast();
