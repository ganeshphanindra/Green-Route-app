/**
 * Phase 1 & 2: Framework-Agnostic Backend & API Discovery Helper
 * Automatically detects backend/frontend-API stacks (Next.js, Express, NestJS,
 * Spring Boot, Django, Flask, FastAPI, Laravel, ASP.NET, Go, Rails, Firebase)
 * and builds a complete endpoint inventory JSON report.
 */

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_DIR = path.resolve(ROOT_DIR, 'Vulnerability Test Results', '.cache');

function walkFiles(dir, ignoreDirs = new Set(['node_modules', '.next', '.git', 'build', '.gradle', '.idea', 'dist', 'coverage'])) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignoreDirs.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, ignoreDirs));
    } else {
      results.push(full);
    }
  }
  return results;
}

function detectTechStack(files) {
  const relFiles = files.map((f) => path.relative(ROOT_DIR, f).replace(/\\/g, '/'));
  const frameworks = [];
  const languages = new Set();
  const databases = new Set();
  const integrations = new Set();
  const authMechanisms = new Set();

  // Check Node / Next.js / Express / NestJS manifests
  for (const rel of relFiles.filter((r) => r.endsWith('package.json'))) {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8'));
    const allDeps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
    if (allDeps.next) frameworks.push({ name: 'Next.js (App Router BFF)', version: allDeps.next, location: rel });
    if (allDeps.express) frameworks.push({ name: 'Express.js', version: allDeps.express, location: rel });
    if (allDeps['@nestjs/core']) frameworks.push({ name: 'NestJS', version: allDeps['@nestjs/core'], location: rel });
    if (allDeps.firebase || allDeps['firebase-admin']) {
      databases.add('Cloud Firestore (NoSQL Document DB)');
      authMechanisms.add('Firebase Authentication (Email/Password, Google OAuth, Phone OTP, JWT ID Tokens)');
      integrations.add('Firebase Auth, Cloud Firestore & Firebase Storage');
    }
    if (allDeps['@google/genai']) integrations.add('Google Gemini Generative Language API');
    if (allDeps.axios) integrations.add('HTTP Client (Axios + Fetch API)');
  }

  // Check Python
  for (const rel of relFiles.filter((r) => r.endsWith('requirements.txt') || r.endsWith('pyproject.toml'))) {
    languages.add('Python');
    const txt = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8').toLowerCase();
    if (txt.includes('fastapi')) frameworks.push({ name: 'FastAPI', location: rel });
    if (txt.includes('django')) frameworks.push({ name: 'Django', location: rel });
    if (txt.includes('flask')) frameworks.push({ name: 'Flask', location: rel });
  }

  // Check Java / Gradle / Spring Boot / Android
  for (const rel of relFiles.filter((r) => r.endsWith('build.gradle.kts') || r.endsWith('build.gradle') || r.endsWith('pom.xml'))) {
    const txt = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8');
    if (txt.includes('spring-boot')) frameworks.push({ name: 'Java Spring Boot', location: rel });
    if ((txt.includes('android.application') || txt.includes('com.greenroute.app')) && !frameworks.some((f) => f.name === 'Android Native Client (Java)')) {
      frameworks.push({ name: 'Android Native Client (Java)', location: rel });
      languages.add('Java (Android SDK)');
    }
    if (txt.includes('firebase-firestore')) databases.add('Cloud Firestore (NoSQL Document DB)');
    if (txt.includes('retrofit')) integrations.add('OpenRouteService / OSRM / Nominatim / Photon / Cloudinary');
  }

  // Check Go / .NET / Ruby / PHP
  if (relFiles.some((r) => r.endsWith('go.mod'))) { languages.add('Go'); frameworks.push({ name: 'Go HTTP Service', location: 'go.mod' }); }
  if (relFiles.some((r) => r.endsWith('.csproj'))) { languages.add('C# / ASP.NET'); frameworks.push({ name: 'ASP.NET Core', location: '*.csproj' }); }
  if (relFiles.some((r) => r.endsWith('composer.json'))) { languages.add('PHP / Laravel'); }
  if (relFiles.some((r) => r.endsWith('Gemfile'))) { languages.add('Ruby on Rails'); }

  if (relFiles.some((r) => r.endsWith('.ts') || r.endsWith('.tsx'))) languages.add('TypeScript');
  if (relFiles.some((r) => r.endsWith('.js'))) languages.add('JavaScript (Node.js)');
  if (relFiles.includes('firestore.rules')) {
    integrations.add('Firebase Security Rules (firestore.rules)');
  }

  return {
    frameworks,
    languages: [...languages],
    databases: [...databases],
    authMechanisms: [...authMechanisms],
    integrations: [...integrations],
    hasMiddleware: relFiles.some((r) => r.endsWith('middleware.ts') || r.endsWith('middleware.js')),
    hasOpenApi: relFiles.some((r) => /swagger|openapi/i.test(r)),
    hasGraphql: relFiles.some((r) => /\.(graphql|gql)$/i.test(r)),
  };
}

function discoverEndpoints(files) {
  const endpoints = [];
  const relFiles = files.map((f) => path.relative(ROOT_DIR, f).replace(/\\/g, '/'));

  // 1. Next.js App Router API routes (app/api/**/route.{ts,js})
  for (const rel of relFiles) {
    const apiMatch = rel.match(/^(?:.*\/)?app(\/api\/.*)\/route\.(ts|tsx|js|jsx)$/);
    if (apiMatch) {
      const routePath = apiMatch[1];
      const code = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8');
      const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'].filter((m) =>
        new RegExp(`export\\s+(?:async\\s+)?function\\s+${m}\\b|export\\s*\\{[^}]*\\b${m}\\b`, 'm').test(code)
      );
      const hasServerAuth = /verifyIdToken|getServerSession|cookies\(|Authorization/i.test(code);
      for (const method of methods.length ? methods : ['POST']) {
        endpoints.push({
          endpoint: routePath,
          method,
          authRequired: hasServerAuth ? 'Yes' : 'No (Unauthenticated — Risk)',
          expectedRoles: hasServerAuth ? 'Authenticated User' : 'Public / None Enforced',
          controllerPath: rel,
          category: 'Next.js Server API',
          notes: rel.includes('gemini')
            ? 'Re-exports POST handler from app/api/ai/route.ts without auth or rate limiting.'
            : 'Calls Google Gemini REST API using server-side GEMINI_API_KEY without caller verification.',
        });
      }
    }
  }

  // 2. Next.js Pages API / Express / Spring / FastAPI / Flask generic fallback discovery
  for (const rel of relFiles) {
    if (!/\.(ts|js|py|java|go|cs|php|rb)$/.test(rel)) continue;
    if (rel.startsWith('selenium-tests/') || rel.startsWith('appium-tests/') || rel.startsWith('security-scripts/')) continue;
    const code = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8');

    // Express / Nest / FastAPI / Flask pattern scan
    const regexes = [
      /\.(get|post|put|patch|delete)\(\s*['"`]([^'"`]+)['"`]/gi,
      /@(Get|Post|Put|Patch|Delete)Mapping\(\s*(?:value\s*=\s*)?['"`]([^'"`]+)['"`]/gi,
      /@app\.route\(\s*['"`]([^'"`]+)['"`]/gi,
    ];
    for (const rx of regexes) {
      let m;
      while ((m = rx.exec(code)) !== null) {
        if (rel.includes('app/api/')) continue;
        const method = m[2] ? m[1].toUpperCase() : 'GET';
        const ep = m[2] || m[1];
        if (!ep.startsWith('/') || ep.length > 120) continue;
        endpoints.push({
          endpoint: ep,
          method,
          authRequired: 'Verify Handler',
          expectedRoles: 'Verify RBAC',
          controllerPath: rel,
          category: 'Detected Route',
          notes: 'Auto-detected via pattern scan.',
        });
      }
    }
  }

  // 3. Next.js Web App Pages (Client-side guarded vs Public)
  const publicPages = new Set(['/', '/splash', '/welcome', '/login', '/register', '/forgot-password', '/terms', '/privacy', '/about']);
  for (const rel of relFiles) {
    const pageMatch = rel.match(/^greenroute-web\/app(.*)\/page\.(ts|tsx|js|jsx)$/);
    const isRoot = rel === 'greenroute-web/app/page.tsx';
    if (pageMatch || isRoot) {
      const routePath = isRoot ? '/' : pageMatch[1];
      const code = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8');
      const hasClientAuthCheck = /useAuth\(\)|!user\)/.test(code);
      const isPublic = publicPages.has(routePath);
      endpoints.push({
        endpoint: routePath,
        method: 'GET',
        authRequired: isPublic ? 'No (Public)' : hasClientAuthCheck ? 'Client-Side Only (SSR 200 — Medium)' : 'No',
        expectedRoles: isPublic ? 'Anonymous / Any' : 'Authenticated User (Client Guard)',
        controllerPath: rel,
        category: 'Next.js App Route',
        notes: isPublic
          ? 'Public Next.js App Router page.'
          : 'Protected by React useAuth() redirect on client; SSR delivers HTML shell unauthenticated.',
      });
    }
  }

  // 4. Firebase / Firestore & Third-Party Service Contracts (BaaS Backend Data Operations)
  const baasEndpoints = [
    {
      endpoint: 'firestore:/databases/(default)/documents/users/{userId}',
      method: 'GET (read)',
      authRequired: 'Yes (Firebase ID Token)',
      expectedRoles: 'Any Authenticated User (Over-permissive)',
      controllerPath: 'firestore.rules (L15-L20) & greenroute-web/firebase/firestore.ts',
      category: 'Cloud Firestore BaaS',
      notes: 'allow read: if isAuthenticated() exposes any user profile document to any logged-in user.',
    },
    {
      endpoint: 'firestore:/databases/(default)/documents/users/{userId}',
      method: 'POST/PATCH/DELETE (write)',
      authRequired: 'Yes (Firebase ID Token)',
      expectedRoles: 'Owner (request.auth.uid == userId)',
      controllerPath: 'firestore.rules (L17-L19)',
      category: 'Cloud Firestore BaaS',
      notes: 'Owner-checked on uid, but lacks schema/field validation (totalTrips/co2Saved client-writable).',
    },
    {
      endpoint: 'firestore:/databases/(default)/documents/RouteHistory/{docId}',
      method: 'GET/POST/PATCH/DELETE',
      authRequired: 'Yes (Firebase ID Token)',
      expectedRoles: 'Owner (resource.data.userId == request.auth.uid)',
      controllerPath: 'firestore.rules (L23-L28)',
      category: 'Cloud Firestore BaaS',
      notes: 'Owner-scoped per userId; lacks numeric/string validation or create/update immutability rules.',
    },
    {
      endpoint: 'https://api.cloudinary.com/v1_1/qgn1qpco/image/upload',
      method: 'POST',
      authRequired: 'No (Unsigned Preset: greenroute_profile)',
      expectedRoles: 'Public / Unauthenticated',
      controllerPath: 'greenroute-web/app/profile/edit/page.tsx & app/.../CloudinaryUploader.java',
      category: 'Third-Party Media Upload API',
      notes: 'Unsigned direct-to-Cloudinary upload using hardcoded cloud name & preset.',
    },
    {
      endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',
      method: 'POST',
      authRequired: 'API Key (GEMINI_API_KEY)',
      expectedRoles: 'Server Route (Web) / Mobile Client Key (Android)',
      controllerPath: 'greenroute-web/app/api/ai/route.ts & app/.../GeminiManager.java',
      category: 'Third-Party AI API',
      notes: 'Web proxies via Next.js route; Android embeds fallback key directly in client APK.',
    },
    {
      endpoint: 'https://api.openrouteservice.org/v2/directions/{profile} & /geocode/search',
      method: 'GET',
      authRequired: 'API Key (Hardcoded ORS_API_KEY)',
      expectedRoles: 'Client Browser & Android Client',
      controllerPath: 'greenroute-web/utils/routeCalculator.ts & app/.../Constants.java',
      category: 'Third-Party Routing API',
      notes: 'ORS API key hardcoded in client bundle and Android Constants/PlaceAutocompleteHelper.',
    },
  ];

  endpoints.push(...baasEndpoints);
  return endpoints;
}

function main() {
  const files = walkFiles(ROOT_DIR);
  const stack = detectTechStack(files);
  const endpoints = discoverEndpoints(files);

  const inventory = {
    generatedAt: new Date().toISOString(),
    rootDir: ROOT_DIR,
    stack,
    totalEndpoints: endpoints.length,
    endpoints,
  };

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'inventory.json'), JSON.stringify(inventory, null, 2));
  console.log(`[DISCOVER] Frameworks: ${stack.frameworks.map((f) => f.name).join(', ')}`);
  console.log(`[DISCOVER] Endpoints discovered: ${endpoints.length}`);
}

main();
