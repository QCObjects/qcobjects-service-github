# qcobjects-service-github

QCObjects service package for GitHub API integration. Provides frontend `JSONService` and `Service` classes for consuming the GitHub REST API from QCObjects applications.

This is a **frontend service package**: it ships browser-ready service classes that an app
imports and bundles. It is not a backend microservice, and it registers no server route.

## Installation

```bash
npm i @qcobjects/qcobjects-service-github
```

## Implementing it in your app

The package is consumed like any other QCObjects dependency: install it, import it once
from your app entry point, then use the service classes either by name (through the SDK
`serviceClass` attribute) or directly from your own code.

### 1. Add it as a runtime dependency

```bash
cd my-qcobjects-app
npm i @qcobjects/qcobjects-service-github
```

It must land in `dependencies` (not `devDependencies`): the app bundler resolves it from
`node_modules` when it builds the browser bundle.

```json
{
  "dependencies": {
    "@qcobjects/qcobjects-service-github": "^1.0.6"
  }
}
```

### 2. Import it once from your app entry point

The package registers its classes with QCObjects' `Package()` system as a side effect of
the import, so a single import is enough to make them resolvable at runtime by class name.

```typescript
// src/js/packages/org.quickcorp.custom.ts
import "@qcobjects/qcobjects-service-github";
```

Importing it by name works too, and is what you want when you instantiate the classes
yourself:

```typescript
import {
  GitHubService,
  GitHubTagService,
  QCObjectsVersionService,
  QCObjectsStarsForksService
} from "@qcobjects/qcobjects-service-github";
```

`qcobjects` is a **peer dependency** of this package: the package never bundles it, the
consuming app bundles `qcobjects` and this package together. Do not add
`@qcobjects/qcobjects-service-github` to the app's esbuild `external` list — externalizing
it is what breaks browser builds, because the classes would never reach the bundle.

### 3. Call a service from your own code

Services are executed with `serviceLoader()`, which picks the transport (XHR in the
browser, `http`/`https`/`http2` in Node) and returns a promise.

```typescript
import { New, ClassFactory, serviceLoader } from "qcobjects";

export async function loadRepos() {
  // resolve the registered class by name...
  const service = New(ClassFactory("GitHubService"), {
    url: "https://api.github.com/orgs/QCObjects/repos"
  });

  // ...or instantiate the exported class directly
  // const service = new GitHubService();

  await serviceLoader(service);

  // GitHubService extends JSONService, so the parsed payload lands in JSONresponse
  return (service.JSONresponse as any).result;
}
```

Inside a controller, the same call usually belongs to `done()` or to an effect:

```typescript
import { Controller, New, ClassFactory, serviceLoader } from "qcobjects";

export class ReposController extends Controller {
  async done() {
    const service = New(ClassFactory("GitHubTagService"));
    await serviceLoader(service);
    const items = (service.JSONresponse as any).result;
    (this.component as any).body.innerHTML = items
      .map((item: any) => `<li><a href="${item.url}">${item.title}</a></li>`)
      .join("");
  }
}
```

> Resolve classes by their **class name** (`GitHubService`), not by the package namespace.
> `ClassFactory("com.qcobjects.services.github")` resolves the last class registered in that
> namespace, not the one you are looking for.

### 4. Bind a service to a component from a template

SDK components (`ListComponent`, `GridComponent`, `SliderComponent`, ...) read their data
source from the `serviceClass` attribute and look the class up with `ClassFactory`. Because
step 2 registered the classes globally, the plain class name is enough:

```html
<!-- src/templates/components/article1.tpl.html -->
<github-grid cols="2" componentClass="GitHubGrid"
  serviceClass="GitHubTagService" response-to="data">
</github-grid>
```

```html
<!-- src/templates/components/pages/about-of.tpl.html -->
<component class="logo" serviceClass="QCObjectsVersionService" response-to="data"
  name="../../img/logo-qcobjects-version"></component>
<component name="pages/qcobjects-forks-stars" serviceClass="QCObjectsStarsForksService"
  response-to="data"></component>
```

### 5. Point the service at a different organization or repository

The packaged classes target the QuickCorp organization. Override `url` (and `name`, which
is the cache key when `cached` is enabled) on the instance:

```typescript
const service = new GitHubService();
service.url = "https://api.github.com/orgs/QCObjects/repos";
service.name = "qcobjects_repos";
```

The `done()` implementation of each class expects GitHub's own response schema, so any
endpoint returning the same shape works.

### Available services

| Class | Purpose | Endpoint |
|-------|---------|----------|
| `GitHubService` | List organization repositories | `GET /orgs/QuickCorp/repos` |
| `GitHubTagService` | Search repositories by tag | `GET /search/repositories?q=qcobjects` |
| `QCObjectsVersionService` | Get QCObjects framework tags | `GET /repos/QuickCorp/QCObjects/tags` |
| `QCObjectsStarsForksService` | Get repository stats | `GET /repos/QuickCorp/QCObjects` |

### Response shapes after the call

| Class | Payload lands in | Shape |
|-------|------------------|-------|
| `GitHubService` | `JSONresponse.result` | array of `{id, description, title, url, repo_stargazers_count, repo_watchers_count}` (reversed by the service) |
| `GitHubTagService` | `JSONresponse.result` | same item shape, taken from the `items` array of the search response |
| `QCObjectsVersionService` | `template` | `{version: "vX.Y.Z"}` — name of the first tag |
| `QCObjectsStarsForksService` | `template` | `{forks, stars, watchers, size}` — `size` rounded to KB |

`GitHubService` and `GitHubTagService` extend `JSONService`, so their payload is parsed
into `JSONresponse`. `QCObjectsVersionService` and `QCObjectsStarsForksService` extend
`Service` and leave the reshaped payload in `template`.

### Verifying the integration

After the app bundle is built, the classes must be inside it:

```bash
npm run publish:web          # or your app's esbuild task

grep -c "GitHubService" public/js/packages/org.quickcorp.custom.js

python3 -c "import json; d=json.load(open('public/js/packages/org.quickcorp.custom.js.map')); \
print([s for s in d['sources'] if 'qcobjects-service-github' in s])"
```

The source map must list `node_modules/@qcobjects/qcobjects-service-github/...`, and the
bundle must not contain a stale copy of a local `com.qcobjects.services.github` module.

### Production notes

- **Rate limits:** the classes call `api.github.com` unauthenticated, which is limited to
  60 requests per hour and per IP. Enable `service.cached = true` or proxy the call through
  your own backend when you need more.
- **CORS:** the services send `Content-Type: application/json` without the `charset`
  header, so the browser does not trigger a CORS preflight against `api.github.com`.
- **Secrets:** never put a GitHub token in the app bundle. For authenticated or private
  data, expose a backend microservice route in your app and call that instead.

## Usage

### Import services

```typescript
import { GitHubService, GitHubTagService, QCObjectsVersionService, QCObjectsStarsForksService } from "@qcobjects/qcobjects-service-github";
```

Importing the module automatically registers the classes with QCObjects' `Package()` system, making them available via `ClassFactory()` at runtime.

The package exposes its ESM module through the `exports` map for browser bundlers. `qcobjects` is a peer dependency: it stays external in this package and is bundled by the consuming application.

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

# Browser bundle (CJS + ESM + IIFE)
npm run build:browser
```

`npm run build:browser` calls `qcobjects build:frontend-service tsconfig.json`, which emits
`public/cjs/index.cjs`, `public/esm/index.mjs` and `public/browser/index.js`. The `exports`
map in `package.json` points `import` at the ESM bundle, `require` at the CJS bundle and
`types` at `public/types/index.d.ts`, so bundlers resolve an importable module instead of
the IIFE global.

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
- qcobjects-cli >= 2.7.13 < 3.0.0 (dev dependency, provides `build:frontend-service`)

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
8. **Use `qcobjects build:frontend-service tsconfig.json`** for the CJS/ESM/browser bundles
9. **Ship an `exports` map** (`types` / `import` / `require`) so bundlers resolve an importable module instead of the IIFE global
10. **Peer dependency**: `"qcobjects": ">=2.7.0 <3.0.0"` — never bundle qcobjects
11. **Never commit `public/` or `build/`** — add to `.gitignore`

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

1. Tag a release: `git tag -a v1.0.7 -m "Release 1.0.7"`
2. Push the tag: `git push origin v1.0.7`
3. GitHub Actions runs `npm publish` using OIDC trust with npmjs.org
4. The package is published under `@qcobjects/qcobjects-service-github`

**Prerequisite:** The `npmjs.org` org (`@qcobjects`) must have OIDC trust configured for `https://token.actions.githubusercontent.com` with subject `repo:QCObjects/qcobjects-service-github:*`.

### Publishing

```bash
npm version patch   # or minor/major
git push origin main
git push origin v1.0.7   # CI handles OIDC npm publish
```

---

## License

MIT
