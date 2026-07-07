# TK Pro Enterprise OS

An enterprise-grade AI Operating System that enables ChatGPT to securely manage, automate, and orchestrate an entire organisation through modular Google Workspace services.

---

## Architecture

```
ChatGPT (GPT Actions)
        │
        ▼
Cloudflare Worker          ← API key enforcement, CORS, gateway
        │
        ▼
Google Apps Script         ← Main.gs → Router.gs
        │
        ▼
ServiceRegistry            ← Dynamic action-to-service resolution
        │
        ├── System          system.describe, system.health
        ├── Drive           drive.list, drive.search, drive.read …
        ├── Docs            docs.create, docs.read, docs.append …
        ├── Sheets          sheets.create, sheets.read, sheets.write …
        ├── Gmail           gmail.send, gmail.list, gmail.search …
        ├── Calendar        calendar.list, calendar.create, calendar.update …
        └── Forms           forms.list, forms.read, forms.responses
```

---

## Current Services

| Service  | Version | Actions |
|----------|---------|---------|
| System   | 1.0.0   | system.describe, system.health |
| Drive    | 1.1.0   | drive.list, drive.search, drive.read, drive.createFolder, drive.rename, drive.move, drive.delete |
| Docs     | 1.0.0   | docs.create, docs.read, docs.append, docs.replace, docs.list |
| Sheets   | 1.0.0   | sheets.create, sheets.list, sheets.listTabs, sheets.read, sheets.write, sheets.append, sheets.clear |
| Gmail    | 1.0.0   | gmail.send, gmail.list, gmail.read, gmail.search, gmail.draft, gmail.reply, gmail.trash |
| Calendar | 1.0.0   | calendar.list, calendar.create, calendar.read, calendar.update, calendar.delete |
| Forms    | 1.0.0   | forms.list, forms.read, forms.responses |

---

## Quick Start

### Prerequisites

- [Google Clasp](https://github.com/google/clasp) — to push backend to Apps Script
- [Wrangler](https://developers.cloudflare.com/workers/wrangler/) — to deploy the Cloudflare Worker
- A Google account with Apps Script and Drive access
- A Cloudflare account

### Setup

1. Clone the repo and install dependencies:
   ```bash
   npm install
   cd worker && npm install
   ```

2. Run bootstrap to verify project structure:
   ```bash
   node bootstrap.js
   ```

3. Configure the CLI (create `.tk-config.json` in project root):
   ```json
   {
     "workerUrl": "https://your-worker.your-subdomain.workers.dev",
     "apiKey": "your-api-key-here"
   }
   ```

4. Deploy the backend:
   ```bash
   node scripts/tk.js deploy.backend
   ```

5. Deploy the Worker:
   ```bash
   node scripts/tk.js deploy.worker
   ```

6. Verify:
   ```bash
   node scripts/tk.js ping
   node scripts/tk.js describe
   ```

---

## CLI

```
node scripts/tk.js <command>

System
  ping                     Ping the running OS
  status                   Show local CLI config
  describe                 List all services and actions
  health                   Health check
  doctor                   Launch readiness checks

Backend
  deploy.backend           Push Apps Script via clasp

Worker
  deploy.worker            Deploy Cloudflare Worker
  deploy.all               Deploy backend + Worker

Git
  git.status               git status
  git.push [message]       git add . && commit && push
  git.pull                 git pull
  git.log                  Last 20 commits
```

---


## GPT Actions Schema

The repository includes a starter OpenAPI 3.1 schema for Custom GPT Actions at `docs/openapi.yaml`. Before importing it into the GPT builder, replace the placeholder server URL with the deployed Cloudflare Worker URL and configure `X-API-Key` authentication.

---

## Request Format

### GET
```
GET /?action=drive.list&folderId=<id>
X-API-Key: <key>
```

### POST
```
POST /
X-API-Key: <key>
Content-Type: application/json

{
  "action": "docs.create",
  "data": {
    "title": "My Document",
    "body":  "Hello, world."
  }
}
```

### Response Envelope
```json
{
  "status":    "success",
  "code":      200,
  "message":   "Document created.",
  "data":      { ... },
  "timestamp": "2026-07-07T12:00:00.000Z"
}
```

---

## Testing

Run repository-level static contract tests locally with Node:

```bash
npm test
```

These tests validate service registration, manifest/action consistency, action uniqueness, and CLI manifest wiring without requiring Google Apps Script credentials.

Apps Script runtime tests also run inside the Apps Script IDE. Open `Test.gs` and run:

- `runAllTests()` — run the full test suite
- `testHelpers()` — utility function tests
- `testValidation()` — input validation tests
- `testRegistry()` — service registry tests
- `testSystem()` — System service tests
- `testRouter()` — Router dispatch tests

---

## Folder Structure

```
tk-pro-enterprise-os/
├── backend/              Google Apps Script source files
│   ├── Main.gs           HTTP entry point
│   ├── Router.gs         Request dispatcher
│   ├── ServiceRegistry.gs Service discovery
│   ├── Config.gs         Central configuration
│   ├── Constants.gs      HTTP codes, statuses, action names
│   ├── Auth.gs           Authentication layer
│   ├── Permissions.gs    Workspace access control
│   ├── Validation.gs     Input validation
│   ├── Response.gs       Standardised JSON responses
│   ├── Logger.gs         Structured logging
│   ├── Helpers.gs        Utility functions
│   ├── Systems.gs        System service
│   ├── Drive.gs          Google Drive service
│   ├── Docs.gs           Google Docs service
│   ├── Sheets.gs         Google Sheets service
│   ├── Gmail.gs          Gmail service
│   ├── Calendar.gs       Google Calendar service
│   ├── Forms.gs          Google Forms service
│   └── Test.gs           Test suite
├── worker/
│   └── src/index.js      Cloudflare Worker gateway
├── scripts/
│   ├── tk.js             CLI entry point
│   └── commands/         Modular command implementations
├── docs/                 Developer documentation
├── tests/                Integration test stubs
├── knowledge/            Knowledge base
├── bootstrap.js          Project setup script
├── tk.commands.json      CLI command manifest
└── README.md
```

---

## Version

**0.4.0** — Full Google Workspace V1 service layer complete.

See [CHANGELOG.md](CHANGELOG.md) for release history.
