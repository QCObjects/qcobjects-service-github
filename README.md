# qcobjects-service-github

QCObjects service package for GitHub API integration. Provides frontend `JSONService` and `Service` classes for consuming the GitHub REST API from QCObjects applications.

## Installation

```bash
npm i --save-dev qcobjects-service-github
```

## Usage

### Import services

```typescript
import { GitHubService, GitHubTagService, QCObjectsVersionService, QCObjectsStarsForksService } from "qcobjects-service-github";
```

Importing the module automatically registers the classes with QCObjects' `Package()` system, making them available via `ClassFactory()` at runtime.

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
import { GitHubService } from "qcobjects-service-github";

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

## License

MIT
