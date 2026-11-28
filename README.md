# qcobjects-service-github

QCObjects service package for GitHub API integration. Provides frontend `JSONService` and `Service` classes for consuming the GitHub REST API from QCObjects applications.

## Installation

```bash
npm i @qcobjects/qcobjects-service-github
```

## Usage

### Import services

```typescript
import { GitHubService, GitHubTagService, QCObjectsVersionService, QCObjectsStarsForksService } from "@qcobjects/qcobjects-service-github";
```

Importing the module automatically registers the classes with QCObjects' `Package()` system, making them available via `ClassFactory()` at runtime.

The package exposes its ESM module through the `exports` map for browser bundlers. `qcobjects` is a peer dependency: it stays external in this package and is bundled by the consuming application.

### Available services

| Class | Purpose | Endpoint |
|-------|---------|----------|
| `GitHubService` | List organization repositories | `GET /orgs/QuickCorp/repos` |
| `GitHubTagService` | Search repositories by tag | `GET /search/repositories?q=qcobjects` |
| `QCObjectsVersionService` | Get QCObjects framework tags | `GET /repos/QuickCorp/QCObjects/tags` |
| `QCObjectsStarsForksService` | Get repository stats | `GET /repos/QuickCorp/QCObjects` |

### Example usage in QCObjects app

```typescript
import { CONFIG, Service } from "qcobjects";
import { GitHubService } from "@qcobjects/qcobjects-service-github";

// The service is auto-registered via Package()
// Use it in your controllers or components:

class MyController extends Controller {
  async loadRepos() {
    const svc = new GitHubService();
    // svc.method = "GET", svc.url = "https://api.github.com/orgs/QuickCorp/repos"
    // Uses QCObjects JSONService for XHR requests
  }
}
```

### CORS-safe headers

All services send `Content-Type: application/json` without the `charset` header, which avoids CORS preflight failures when calling external APIs like `api.github.com` from browser applications.

## Build

This package uses the canonical QCObjects CLI build commands:

```bash
# Full build (types + JS + browser bundle)
npm run build

# Type declarations only
npm run build:ts-types

# JavaScript (CJS) build with tests
npm run build:ts

# Browser bundle (ESM + IIFE)
npm run build:browser
```

## Development

```bash
# Install dependencies
npm i

# Run tests
npm test

# Lint
npm run lint

# Version bump
npm run v-patch
npm run v-minor
npm run v-major
```

## Requirements

- Node >= 22
- npm >= 10
- qcobjects >= 2.7.0 < 3.0.0 (peer dependency)

## Scaffold a New Frontend Service Package

This package is designed to be a **template** for creating new QCObjects frontend service packages.
AI agents can copy this structure to scaffold new service packages that wrap external APIs.

### Scaffold Prompt (copy-paste for agents)

```markdown
# Scaffold a QCObjects Frontend Service Package

Goal: Create a new npm package that wraps a frontend-facing API as QCObjects Service/JSONService classes,
following the same patterns as qcobjects-service-github.

## Required file structure

<package-name>/
├── package.json              # Canonical QCObjects build scripts
├── tsconfig.json             # CJS compile config
├── tsconfig.d.json           # Type declarations config (outFile: public/types/index.d.ts)
├── tsconfig.jasmine.json     # Test compile config
├── .eslintrc.json            # ESLint config
├── .eslintignore
├── .gitignore
├── jasmine.json              # Jasmine config
├── README.md                 # This file + Agent Scaffolding section
├── src/
│   ├── index.ts              # Entry point: export all classes
│   └── ts/
│       └── org.qcobjects.services.<name>.ts   # Source: exported service classes
├── spec/
│   └── testsSpec.ts          # Jasmine tests (test class instantiation, properties, CORS headers)
└── public/                   # Build output (gitignored)
    ├── cjs/index.cjs         # CommonJS bundle
    ├── esm/index.mjs         # ESM bundle
    ├── browser/index.js      # Browser IIFE bundle
    └── types/index.d.ts      # Type declarations
```

### Required package.json scripts (canonical QCObjects commands)

```json
{
  "scripts": {
    "build": "npm run build:ts-types && npm run build:ts && npm run build:browser",
    "build:ts-types": "qcobjects build:ts tsconfig.d.json",
    "build:ts": "npm test && qcobjects build:ts tsconfig.json",
    "build:browser": "qcobjects build:frontend-service tsconfig.json",
    "test": "(npm run lint && npm run test:jasmine)",
    "lint": "(npx -y eslint src/**/*.ts --fix )",
    "test:jasmine": "npm run test:ts-types && npx ts-node -r tsconfig-paths/register --project ./tsconfig.jasmine.json ./node_modules/jasmine/bin/jasmine.js build/test/testsSpec.js",
    "test:ts-types": "qcobjects build:ts tsconfig.jasmine.json",
    "preversion": "npm cache verify && npm test",
    "postversion": "git push && git push --tags",
    "v-patch": "qcobjects v-patch",
    "v-minor": "qcobjects v-minor",
    "v-major": "qcobjects v-major"
  },
  "peerDependencies": {
    "qcobjects": ">=2.7.0 <3.0.0"
  },
  "devDependencies": {
    "qcobjects": ">=2.7.0 <3.0.0",
    "typescript": "^5.7.2"
  }
}
```

### Source class pattern

```typescript
export class MyService extends JSONService {
  name = "myservice";
  external = true;
  cached = false;
  method = "GET";
  headers = { "Content-Type": "application/json", "charset": "utf-8" };
  url = "https://api.example.com/endpoint";
  withCredentials = false;

  constructor() {
    super();
    delete this.headers.charset; // CORS-safe: remove charset for external APIs
  }

  done({ request, service }: StandardResponse) {
    // parse service.template, set this.body, call super.done()
  }
}

Package("com.qcobjects.services.<name>", [
  MyService,
  // ... other exported classes
]);
```

### Key rules

1. **Always export the class** (`export class MyService`) so it can be imported by app templates
2. **Always register via `Package()`** so `ClassFactory()` works at runtime
3. **Always `delete this.headers.charset`** in the constructor for external API calls (avoids CORS preflight failures)
4. **Always extend `JSONService`** for JSON APIs or `Service` for other response types
5. **Always set `external = true`** for cross-origin APIs
6. **Always include Jasmine tests** covering: class extends correct base, name, external, cached, method, url, charset absent, Package registration
7. **Use `qcobjects build:ts tsconfig.json`** (not `node ./transpile.js`) for TypeScript compilation
8. **Use `node ./build-esbuild.js`** for CJS/ESM/browser bundles
9. **Peer dependency**: `"qcobjects": ">=2.7.0 <3.0.0"` — never bundle qcobjects
10. **Never commit `public/` or `build/`** — add to `.gitignore`

### CI/CD

This package uses GitHub Actions for CI/CD. All workflows live in `.github/workflows/`:

| Workflow | Trigger | Purpose |
|----------|---------|---------|
| `ci.yml` | push/PR to `main`, `development` | Lint, test, and build the package |
| `npmpublish.yml` | push tags matching `v*.*.*` | OIDC-based publish to npm |
| `main-pr-source.yml` | PR to `main` | Enforce PRs come from `development` |
| `open-pr-to-development.yml` | push to `feature/*`, `fix/*`, `bugfix/*` | Auto-create PRs to `development` |

#### OIDC Publishing

The npm publish step uses GitHub Actions OIDC (no `NPM_TOKEN` secret required):

1. Tag a release: `git tag -a v1.0.2 -m "Release 1.0.2"`
2. Push the tag: `git push origin v1.0.2`
3. GitHub Actions runs `npm publish` using OIDC trust with npmjs.org
4. The package is published under `@qcobjects/qcobjects-service-github`

**Prerequisite:** The `npmjs.org` org (`@qcobjects`) must have OIDC trust configured for `https://token.actions.githubusercontent.com` with subject `repo:QCObjects/qcobjects-service-github:*`.

### Publishing

```bash
npm version patch   # or minor/major
git push origin main
git push origin v1.0.1   # CI handles OIDC npm publish
```

---

## License

MIT
