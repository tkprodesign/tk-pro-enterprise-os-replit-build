# TK Pro Enterprise OS — Developer Guide

## Environment Setup

### Requirements

| Tool | Purpose |
|------|---------|
| Node.js ≥ 18 | CLI and Worker tooling |
| [clasp](https://github.com/google/clasp) | Push/pull Apps Script |
| [wrangler](https://developers.cloudflare.com/workers/wrangler/) | Deploy Cloudflare Worker |
| Google account | Apps Script execution |
| Cloudflare account | Worker hosting |

### Installation

```bash
# Install root dependencies
npm install

# Install Worker dependencies
cd worker && npm install && cd ..

# Install clasp globally
npm install -g @google/clasp

# Authenticate clasp
clasp login
```

---

## Project Structure

```
tk-pro-enterprise-os/
├── backend/              Apps Script source (.gs files)
├── worker/src/index.js   Cloudflare Worker
├── scripts/
│   ├── tk.js             CLI entry point
│   └── commands/         Modular command files
├── docs/                 Documentation
├── tests/                Integration test stubs
├── knowledge/            Knowledge base (future)
├── prompts/              GPT prompt templates (future)
├── bootstrap.js          Project setup verification
├── tk.commands.json      CLI manifest
└── README.md
```

---

## Adding a New Service

### 1. Create the service file

```javascript
// backend/MyService.gs

const MyService = {

  meta: {
    name:        "MyService",
    version:     "1.0.0",
    description: "Description of what this service does.",
    actions: [
      {
        name:        "myservice.action",
        description: "What this action does.",
        params:      ["param1 (required)", "param2 (optional)"]
      }
    ]
  },

  handle(action, data = {}) {
    switch (action) {
      case ACTIONS.MY_ACTION: return this.myAction(data);
      default:
        return Response.error(`MyService: unknown action "${action}"`, HTTP.BAD_REQUEST);
    }
  },

  myAction(data = {}) {
    try {
      Validation.required(data.param1, "param1");

      // Business logic here

      LoggerService.info("MyService.myAction()", { param1: data.param1 });

      return Response.success({ result: "..." }, "Action completed.");
    } catch (e) {
      LoggerService.error("MyService.myAction()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  }
};
```

### 2. Add action constants

In `backend/Constants.gs`:
```javascript
const ACTIONS = Object.freeze({
  // ... existing ...
  MY_ACTION: "myservice.action"
});
```

### 3. Register the service

In `backend/ServiceRegistry.gs`, add to `initialize()`:
```javascript
this._register(MyService);
```

No Router changes needed — the registry handles dispatch automatically.

### 4. Test

In `backend/Test.gs`, add a test function:
```javascript
function testMyService() {
  Logger.log("\n── MyService ────────────────────────────");
  // ... assertions
  TestRunner.summary();
}
```

Add `testMyService()` to `runAllTests()`.

### 5. Document

Add the new actions to `docs/API.md`.

---

## Deploying

### Backend (Apps Script)

```bash
node scripts/tk.js deploy.backend
# or directly:
cd backend && clasp push
```

After pushing, redeploy the Apps Script Web App from the Google Apps Script editor:
- **Deploy** → **Manage deployments** → **Edit** → **New version** → **Deploy**

### Worker (Cloudflare)

```bash
node scripts/tk.js deploy.worker
# or directly:
cd worker && npx wrangler deploy
```

Set secrets:
```bash
cd worker
npx wrangler secret put TKPRO_API_KEY
npx wrangler secret put APPS_SCRIPT_URL
npx wrangler secret put INTERNAL_SECRET
```

Set the same `INTERNAL_SECRET` value in Apps Script **Project Settings → Script Properties** before production use.

---

## CLI Configuration

Create `.tk-config.json` in the project root (never commit this file):

```json
{
  "workerUrl": "https://tk-pro-enterprise-os.your-subdomain.workers.dev",
  "apiKey":    "your-secret-api-key"
}
```

Alternatively, set environment variables:
```bash
export TKPRO_WORKER_URL="https://..."
export TKPRO_API_KEY="..."
```

---

## Coding Standards

- Every service must implement `meta` and `handle(action, data)`.
- Use `Validation.*` before any business logic.
- Use `LoggerService.info/error()` at the start and on errors.
- Always return `Response.success()` or `Response.error()` — never raw objects.
- Constants go in `Constants.gs` — never hardcode strings.
- Config values go in `Config.gs` — never hardcode URLs or IDs.
- Non-destructive by default: prefer trash over permanent delete.
- Keep service files independent — services must not call each other directly.
