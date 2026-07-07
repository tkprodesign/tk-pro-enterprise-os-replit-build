# TK Pro Enterprise OS — Project Handoff for ChatGPT Chief Architect

> **Audience:** ChatGPT acting as Chief Architect in Launch War Mode.  
> **Purpose:** Transfer enough architectural, operational, and implementation knowledge to continue development without first rereading the repository.  
> **Snapshot date:** 2026-07-07.  
> **Repository stage:** Strong foundation / pre-launch staging. Not production-ready as a GPT Action yet.

---

## 1. Executive Overview

### Purpose

TK Pro Enterprise OS is intended to be an enterprise-grade AI Operating System backend that allows ChatGPT to securely manage, automate, and orchestrate organizational workflows through modular services. ChatGPT is the natural-language interface; the operating system is the backend service layer.

### Current Development Stage

The project is in a **foundation-complete but launch-incomplete** state:

- Core request path exists: **ChatGPT / GPT Actions → Cloudflare Worker → Google Apps Script → Router → ServiceRegistry → Services**.
- Core Google Workspace service files exist for Drive, Docs, Sheets, Gmail, Calendar, and Forms.
- System introspection exists through `system.describe` and `system.health`.
- A modular CLI exists for status, system calls, deploy commands, and git helpers.
- Static repository contract tests exist and run locally without Google credentials.
- Live integration tests now exist but require deployment credentials; GPT Actions schema import/validation, launch hardening, and several V1 integrations remain incomplete.

### Overall Architecture

The architecture is layered:

```text
ChatGPT / GPT Actions / API client
        |
        | HTTPS + X-API-Key
        v
Cloudflare Worker gateway
        |
        | Injects INTERNAL_SECRET and forwards request
        v
Google Apps Script Web App
        |
        v
Main.gs normalizes HTTP request
        |
        v
Router.gs validates auth and resolves action
        |
        v
ServiceRegistry maps action -> service
        |
        v
Service business logic uses Google Apps APIs
        |
        v
Response.gs returns standard JSON envelope
```

### Core Philosophy

The governing principles are:

- Architecture before features.
- Modularity and single responsibility.
- Business logic independent of HTTP transport.
- Discoverability over hardcoding.
- Self-describing services.
- Consistent validation, logging, permissions, and responses.
- Non-destructive data behavior where possible.
- Manual credential/authentication work must be explicitly documented, never fabricated.

---

## 2. Complete Directory Structure

```text
.
├── README.md
├── CHANGELOG.md
├── LICENSE
├── package.json
├── package-lock.json
├── bootstrap.js
├── tk.commands.json
├── attached_assets/
├── backend/
├── docs/
├── scripts/
├── tests/
└── worker/
```

### Root files

| Path | Responsibility |
|------|----------------|
| `README.md` | Main project overview, architecture, current services, quick start, CLI summary, request format, testing summary, folder structure, current version note. |
| `CHANGELOG.md` | Human-readable version history. |
| `LICENSE` | Project license. |
| `package.json` | Root Node package metadata and local test script. Currently exposes `npm test` for static contract tests. |
| `package-lock.json` | Root npm dependency lockfile. |
| `bootstrap.js` | Creates/verifies expected project folders and baseline files. It is a bootstrap/structure helper, not a production deployment tool. |
| `tk.commands.json` | Declarative command manifest used by the CLI help system. |

### `attached_assets/`

Contains the uploaded source documents and prompt artifacts from the project owner:

- Constitution document.
- Capability specification.
- Service catalog.
- Integration catalog.
- Product roadmap.
- Original large Replit prompt text.

These documents are authoritative project context but are not currently parsed into runtime code.

### `backend/`

Google Apps Script backend. This is the core OS runtime.

| File | Responsibility |
|------|----------------|
| `Main.gs` | Apps Script HTTP entry point. Defines `doGet` and `doPost`, normalizes incoming requests, and delegates to `Router.route`. |
| `Router.gs` | Central action dispatcher. Authenticates the normalized request, handles built-in `ping`, resolves services through `ServiceRegistry`, and calls service handlers. |
| `ServiceRegistry.gs` | Registers services, builds action-to-service index, exposes service/action discovery. |
| `Config.gs` | Central configuration: version, API version, project name, root Drive folder, default calendar, logging/debug flags, timezone, pagination limits. |
| `Constants.gs` | HTTP codes, response statuses, action string constants, MIME type constants. |
| `Auth.gs` | Internal secret validation for Apps Script requests forwarded by Worker. Allows open mode if secret is not configured. |
| `Permissions.gs` | Workspace boundary checks for files/folders under configured root folder. |
| `Validation.gs` | Input validation helpers. |
| `Response.gs` | Standard JSON response envelope factory. |
| `Logger.gs` | Structured logging abstraction around Apps Script logging. |
| `Helpers.gs` | Shared utilities such as timestamp and JSON parsing helpers. |
| `Systems.gs` | System service: ping, describe, health. Note filename is plural `Systems.gs`, service object is `System`. |
| `Drive.gs` | Google Drive service. |
| `Docs.gs` | Google Docs service. |
| `Sheets.gs` | Google Sheets service. |
| `Gmail.gs` | Gmail service. |
| `Calendar.gs` | Google Calendar service. |
| `Forms.gs` | Google Forms service. |
| `Mock.gs` | Mock helpers/test doubles for local Apps Script-style tests. |
| `Test.gs` | Apps Script runtime test suite. |
| `appsscript.json` | Apps Script manifest: runtime, web app access, OAuth scopes. |

### `worker/`

Cloudflare Worker gateway.

| Path | Responsibility |
|------|----------------|
| `worker/src/index.js` | Worker request handler. Validates API key, handles CORS, injects `_secret`, forwards GET/POST to Apps Script, normalizes gateway errors. |
| `worker/wrangler.jsonc` | Cloudflare Worker deployment configuration. |
| `worker/package.json` | Worker npm package with `dev` and `deploy` scripts. |
| `worker/package-lock.json` | Worker dependency lockfile. |

### `scripts/`

Developer CLI.

| Path | Responsibility |
|------|----------------|
| `scripts/tk.js` | Single CLI entry point. Loads `tk.commands.json`, dynamically imports command modules from `scripts/commands`, prints help/version, dispatches command handlers. |
| `scripts/commands/system.js` | System CLI commands: `ping`, `status`, `describe`, `health`. Handles `.tk-config.json` and environment config. |
| `scripts/commands/deploy.js` | Deployment commands: `deploy.backend`, `deploy.worker`, `deploy.all`. Shells out to `clasp` and `wrangler`. |
| `scripts/commands/git.js` | Git helper commands: `git.status`, `git.push`, `git.pull`, `git.log`. |

### `tests/`

| Path | Responsibility |
|------|----------------|
| `tests/static.test.js` | Node-based static contract tests for service registration, manifest/action consistency, unique actions, and CLI manifest wiring. |
| `tests/integration.stub.js` | Placeholder for future live Worker/App Script integration tests. Currently prints guidance only. |

### `docs/`

| Path | Responsibility |
|------|----------------|
| `docs/ARCHITECTURE.md` | Existing architecture overview, request lifecycle, service standard, response envelope, architectural decisions, planned extensions. |
| `docs/API.md` | Human-readable API reference. Not a GPT Actions OpenAPI schema. |
| `docs/DEPLOYMENT.md` | Backend and Worker deployment guide. Needs update for `INTERNAL_SECRET`. |
| `docs/DEVELOPER_GUIDE.md` | Developer onboarding, service creation workflow, coding standards, deployment basics. |
| `docs/TESTING.md` | Testing guide for static Node tests and Apps Script runtime tests. |
| `docs/TODO.md` | Remaining V1 work, V2+ roadmap, known limitations. |
| `docs/PROJECT_HANDOFF.md` | This handoff document. |

---

## 3. System Architecture

### Request Flow

1. Client sends HTTPS request to Cloudflare Worker with `X-API-Key`.
2. Worker handles CORS preflight if method is `OPTIONS`.
3. Worker validates `X-API-Key` against `env.TKPRO_API_KEY`.
4. Worker verifies `env.APPS_SCRIPT_URL` exists.
5. Worker injects `INTERNAL_SECRET` as `_secret` into query params for GET or body for POST.
6. Worker forwards request to Apps Script Web App.
7. Apps Script `Main.gs` normalizes GET/POST into a request object.
8. `Router.route(request)` calls `Auth.validate(request)`.
9. `Auth.validate` checks `_secret` against Apps Script Script Property `INTERNAL_SECRET` if configured.
10. Router handles built-in `ping` or resolves action through `ServiceRegistry.resolve(action)`.
11. Registry returns owning service object.
12. Router calls `service.handle(action, data)`.
13. Service validates input, checks permissions where applicable, calls Apps Script APIs, logs, and returns `Response.success` or `Response.error`.
14. Response envelope returns to Worker, then client.

### Component Relationships

```text
Worker
  depends on: TKPRO_API_KEY, APPS_SCRIPT_URL, INTERNAL_SECRET
  forwards to: Apps Script Web App

Main.gs
  depends on: Router, Helpers
  role: transport normalization only

Router.gs
  depends on: Auth, ServiceRegistry, Response, LoggerService, CONFIG, ACTIONS, HTTP
  role: action dispatch only

ServiceRegistry.gs
  depends on: service globals, LoggerService
  role: service lifecycle and action index

Services
  depend on: ACTIONS, Validation, Permissions, LoggerService, Response, Apps Script native services
  role: business logic

Infrastructure modules
  Config/Constants/Auth/Permissions/Validation/Response/Logger/Helpers
  role: shared OS primitives
```

### Service Boundaries

- Services expose `meta` plus `handle(action, data)`.
- Router does not contain action-specific service logic except `ping` as a built-in availability check.
- Services should not tightly call each other; shared behavior belongs in helpers/infrastructure modules.
- HTTP details are isolated in Worker and Main/Router layers.
- Apps Script service APIs are isolated inside service modules.

### Dependency Graph

```text
ChatGPT/GPT Actions
  -> Cloudflare Worker
    -> Google Apps Script Web App
      -> Main.gs
        -> Router.gs
          -> Auth.gs
          -> ServiceRegistry.gs
            -> System / Drive / Docs / Sheets / Gmail / Calendar / Forms
              -> Config.gs
              -> Constants.gs
              -> Validation.gs
              -> Permissions.gs
              -> Logger.gs
              -> Response.gs
              -> Helpers.gs
              -> Google Apps Script native APIs
```

### Runtime Flow

- Worker runtime: Cloudflare Workers, JavaScript module worker.
- Backend runtime: Google Apps Script V8.
- CLI runtime: Node.js.
- Tests runtime: Node.js for static tests; Apps Script for runtime backend tests.

---

## 4. Every Module

### `backend/Main.gs`

- **Responsibility:** HTTP entry point for Apps Script Web App.
- **Public API:** `doGet(e)`, `doPost(e)`.
- **Implementation:** Converts Apps Script event objects to normalized `{ action, data, _secret }` request shape and delegates to `Router.route`.
- **Dependencies:** `Router`, `Helpers`, `Response`, `LoggerService`, `HTTP`.
- **Status:** Core complete.
- **Limitations:** Apps Script request parsing is coupled to the Worker's `_secret` forwarding convention. Any future auth transport change must preserve or migrate this convention.

### `backend/Router.gs`

- **Responsibility:** Central request dispatcher.
- **Public API:** `Router.route(request)`.
- **Implementation:** Validates auth, trims action, handles built-in `ping`, resolves action via `ServiceRegistry`, verifies `handle`, calls service handler.
- **Dependencies:** `Auth`, `ServiceRegistry`, `Response`, `LoggerService`, `CONFIG`, `ACTIONS`, `HTTP`.
- **Status:** Core complete.
- **Limitations:** Exceptions from `Auth.validate` are not locally wrapped in `Router.route`; global `Main.gs` error handling must catch them. `ping` is both built-in and present in `System.meta`, which is acceptable but should remain intentional.

### `backend/ServiceRegistry.gs`

- **Responsibility:** Service lifecycle and action discovery.
- **Public API:** `initialize`, `resolve(action)`, `get(name)`, `list()`, `describe()`, `actions()`.
- **Implementation:** Lazily registers service globals into `_services`; indexes every declared manifest action into `_actionIndex`.
- **Dependencies:** Service globals: `System`, `Drive`, `Docs`, `Sheets`, `Gmail`, `Calendar`, `Forms`; `LoggerService`.
- **Status:** Core complete for current services.
- **Limitations:** Registration list is still explicitly hardcoded in `initialize`. That is acceptable in Apps Script but not full filesystem-style dynamic discovery. Duplicate action registration silently overwrites earlier owner; static tests now guard this at repository level.

### `backend/Config.gs`

- **Responsibility:** Central constants for project behavior.
- **Public API:** `CONFIG` object.
- **Implementation:** Frozen config object with version, API version, project name, Drive root folder ID, default calendar, debug/logging flags, timezone, pagination defaults.
- **Dependencies:** None.
- **Status:** Functional but environment-specific.
- **Limitations:** `ROOT_FOLDER_ID` is hardcoded. For portability and production deployments, it should move to Script Properties or documented setup config.

### `backend/Constants.gs`

- **Responsibility:** Shared constants.
- **Public API:** `HTTP`, `STATUS`, `ACTIONS`, `MIME`.
- **Implementation:** Frozen objects for HTTP codes, response statuses, action identifiers, and Google MIME types.
- **Dependencies:** None.
- **Status:** Functional.
- **Limitations:** Every new action must be added manually; static contract tests catch manifest constants mismatch.

### `backend/Auth.gs`

- **Responsibility:** Defense-in-depth validation for Apps Script requests.
- **Public API:** `Auth.validate(request)`.
- **Implementation:** Reads `INTERNAL_SECRET` from Apps Script Script Properties and compares it to request `_secret`. If no expected secret is configured, logs a warning and allows the request.
- **Dependencies:** `PropertiesService`, `LoggerService`.
- **Status:** Implemented but not production-safe unless configured.
- **Limitations:** Open mode is allowed when `INTERNAL_SECRET` is missing. Before production, this should be changed or explicitly blocked by deployment checks.

### `backend/Permissions.gs`

- **Responsibility:** Workspace access boundary enforcement.
- **Public API:** Permission helpers such as workspace folder/file checks.
- **Implementation:** Uses DriveApp to verify requested file/folder access is within `CONFIG.ROOT_FOLDER_ID` boundary.
- **Dependencies:** `DriveApp`, `CONFIG`, `LoggerService`.
- **Status:** Important foundation exists.
- **Limitations:** Boundary enforcement depends on correct `ROOT_FOLDER_ID`. Shared drives, shortcuts, ownership edge cases, and moved files need more testing.

### `backend/Validation.gs`

- **Responsibility:** Reusable validation primitives.
- **Public API:** `required`, `string`, `array`, `object`, `email`, `date`, `oneOf`, `range`.
- **Implementation:** Throws descriptive `Error` on invalid input.
- **Dependencies:** None.
- **Status:** Functional.
- **Limitations:** No schema-level validation yet. No URL validation, ID validation, boolean validation, integer validation, or structured object validation.

### `backend/Response.gs`

- **Responsibility:** Standard JSON response envelope.
- **Public API:** `Response.success`, `Response.error`, `Response.warning`, legacy `Response.object`.
- **Implementation:** Builds `{ status, code, message, data, timestamp }` and returns Apps Script `ContentService` JSON output.
- **Dependencies:** `ContentService`, `STATUS`, `HTTP`.
- **Status:** Core complete.
- **Limitations:** No request ID, trace ID, or error code taxonomy beyond HTTP status.

### `backend/Logger.gs`

- **Responsibility:** Structured logging.
- **Public API:** Logging methods such as `info`, `warning`, `error`, `debug`.
- **Implementation:** Wraps Apps Script logging with level, timestamp, and optional data.
- **Dependencies:** Apps Script logging, `CONFIG`.
- **Status:** Functional.
- **Limitations:** No centralized log transport, correlation ID, or redaction policy.

### `backend/Helpers.gs`

- **Responsibility:** Shared utility helpers.
- **Public API:** Utility methods such as timestamp and JSON parsing.
- **Implementation:** Small stateless helpers for common operations.
- **Dependencies:** Usually none beyond Apps Script/JS runtime.
- **Status:** Functional.
- **Limitations:** Keep this module from becoming a dumping ground; shared business logic should become named modules/services.

### `backend/Systems.gs`

- **Responsibility:** Core OS introspection and health.
- **Public API/actions:** `ping`, `system.describe`, `system.health`.
- **Implementation:** Manifest-driven service with `handle`; returns config metadata, registry descriptions, action list, and health timestamp.
- **Dependencies:** `CONFIG`, `ServiceRegistry`, `Helpers`, `Response`, `ACTIONS`, `HTTP`.
- **Status:** Complete for foundation.
- **Limitations:** Filename typo/pluralization (`Systems.gs`) is inconsistent with service object `System`. Consider renaming carefully only if Apps Script deployment order and docs are updated.

### `backend/Drive.gs`

- **Responsibility:** Google Drive file/folder operations.
- **Public API/actions:** `drive.list`, `drive.search`, `drive.read`, `drive.createFolder`, `drive.rename`, `drive.move`, `drive.delete`.
- **Implementation:** Uses DriveApp. Operations validate required IDs/names, enforce workspace folder/file permissions, and return metadata. Delete moves to trash rather than permanent delete.
- **Dependencies:** `DriveApp`, `CONFIG`, `MIME`, `Validation`, `Permissions`, `LoggerService`, `Response`.
- **Status:** Implemented.
- **Limitations:** Search/list performance and pagination need more work. No binary download endpoint. No advanced Drive API support for shared drives, permissions management, comments, or revisions.

### `backend/Docs.gs`

- **Responsibility:** Google Docs create/read/edit/list.
- **Public API/actions:** `docs.create`, `docs.read`, `docs.append`, `docs.replace`, `docs.list`.
- **Implementation:** Uses `DocumentApp` and Drive file movement. Reads plain text; appends paragraphs; replaces text; lists Docs in folder.
- **Dependencies:** `DocumentApp`, `DriveApp`, `CONFIG`, `MIME`, `Validation`, `Permissions`, `LoggerService`, `Response`.
- **Status:** Implemented.
- **Limitations:** Plain-text only; no rich formatting controls, comments, suggestions, tables, images, headers/footers, or granular section editing. `replaceText` behavior uses Apps Script regex semantics.

### `backend/Sheets.gs`

- **Responsibility:** Google Sheets create/list/read/write/append/clear.
- **Public API/actions:** `sheets.create`, `sheets.list`, `sheets.listTabs`, `sheets.read`, `sheets.write`, `sheets.append`, `sheets.clear`.
- **Implementation:** Uses `SpreadsheetApp` and DriveApp. Reads/writes ranges, appends rows after last occupied row, clears ranges.
- **Dependencies:** `SpreadsheetApp`, `DriveApp`, `CONFIG`, `MIME`, `Validation`, `Permissions`, `LoggerService`, `Response`.
- **Status:** Implemented.
- **Limitations:** No formula safety guard, no schema/data validation, no formatting API, no named range support, no sheet creation/deletion/rename actions yet.

### `backend/Gmail.gs`

- **Responsibility:** Gmail send/list/read/search/draft/reply/trash.
- **Public API/actions:** `gmail.send`, `gmail.list`, `gmail.read`, `gmail.search`, `gmail.draft`, `gmail.reply`, `gmail.trash`.
- **Implementation:** Uses `GmailApp`; validates email for send; returns thread/message metadata; supports basic drafts and replies.
- **Dependencies:** `GmailApp`, `Validation`, `CONFIG`, `LoggerService`, `Response`.
- **Status:** Implemented but sensitive.
- **Limitations:** Sending/replying/trashing are high-risk GPT actions and require confirmation/guardrails before production. Custom `from` aliases require Gmail alias setup. Attachments, labels, archiving, marking read/unread, and pagination are not mature.

### `backend/Calendar.gs`

- **Responsibility:** Google Calendar event list/create/read/update/delete.
- **Public API/actions:** `calendar.list`, `calendar.create`, `calendar.read`, `calendar.update`, `calendar.delete`.
- **Implementation:** Uses `CalendarApp`, default calendar or explicit `calendarId`, maps event metadata, creates events with optional description/location/guests, deletes permanently.
- **Dependencies:** `CalendarApp`, `CONFIG`, `Validation`, `LoggerService`, `Response`.
- **Status:** Implemented.
- **Limitations:** Delete is destructive. No explicit date validation beyond Date parsing in service. Guest invite behavior defaults to sending invites. Recurring events, time zones, conference data, reminders, and calendar ACLs are not handled.

### `backend/Forms.gs`

- **Responsibility:** Google Forms list/read/responses.
- **Public API/actions:** `forms.list`, `forms.read`, `forms.responses`.
- **Implementation:** Uses `FormApp` and DriveApp. Lists forms in folder, reads metadata/items, extracts responses.
- **Dependencies:** `FormApp`, `DriveApp`, `CONFIG`, `MIME`, `Validation`, `Permissions`, `LoggerService`, `Response`.
- **Status:** Implemented for read/response retrieval.
- **Limitations:** No `forms.create`; Apps Script `FormApp` has limited creation support and TODO notes that programmatic form creation is not implemented.

### `backend/Mock.gs`

- **Responsibility:** Provide mock/test helpers for Apps Script-style tests.
- **Public API:** Mock primitives used by `Test.gs`.
- **Implementation:** Lightweight fake helpers.
- **Dependencies:** Test harness.
- **Status:** Support module.
- **Limitations:** Not a full offline simulator for Google Apps APIs.

### `backend/Test.gs`

- **Responsibility:** Apps Script runtime test suite.
- **Public API:** `runAllTests()` and individual test group functions.
- **Implementation:** Uses `TestRunner.assert` and `assertEqual`; exercises helpers, validation, constants, registry, system, router.
- **Dependencies:** Apps Script runtime and backend globals.
- **Status:** Useful but not comprehensive.
- **Limitations:** Does not deeply test each Workspace service. Must be run manually in Apps Script editor.

### `worker/src/index.js`

- **Responsibility:** Secure external gateway.
- **Public API:** `fetch(request, env)` Cloudflare Worker handler.
- **Implementation:** Handles OPTIONS, validates `X-API-Key`, ensures `APPS_SCRIPT_URL`, injects `_secret`, forwards GET/POST with JSON content type, returns upstream response, emits gateway error envelopes.
- **Dependencies:** Cloudflare Worker runtime, `env.TKPRO_API_KEY`, `env.APPS_SCRIPT_URL`, `env.INTERNAL_SECRET`.
- **Status:** Functional foundation.
- **Limitations:** No rate limiting, request ID tracking, caching, method rejection for unsupported methods, upstream timeout handling, response validation, or structured logs. Docs do not fully list `INTERNAL_SECRET` in deployment setup.

### `scripts/tk.js`

- **Responsibility:** Single CLI entry point.
- **Public API:** `node scripts/tk.js <command> [options]`.
- **Implementation:** Reads command manifest, imports every `.js` file in `scripts/commands`, maps exported handlers, prints help/version, dispatches command.
- **Dependencies:** Node `fs`, `path`, command modules, `tk.commands.json`.
- **Status:** Functional and extensible.
- **Limitations:** No argument parser, no command schemas, no structured output mode, no interactive setup wizard.

### `scripts/commands/system.js`

- **Responsibility:** CLI commands against live Worker.
- **Public API/commands:** `ping`, `status`, `describe`, `health`.
- **Implementation:** Loads `.tk-config.json` or environment vars, sends HTTP/HTTPS requests with `X-API-Key`, prints formatted responses.
- **Dependencies:** Node `http`, `https`, `url`, `path`, `fs`.
- **Status:** Functional.
- **Limitations:** Minimal error handling; no retries; no schema validation of response; no secure storage for API key.

### `scripts/commands/deploy.js`

- **Responsibility:** CLI deployment commands.
- **Public API/commands:** `deploy.backend`, `deploy.worker`, `deploy.all`.
- **Implementation:** Uses `execSync` to run `cd backend && clasp push` and `cd worker && npx wrangler deploy`.
- **Dependencies:** `clasp`, `wrangler`, shell.
- **Status:** Basic helper.
- **Limitations:** Does not create Apps Script deployments, update `APPS_SCRIPT_URL`, set secrets, or verify deployed health.

### `scripts/commands/git.js`

- **Responsibility:** Git convenience commands.
- **Public API/commands:** `git.status`, `git.push`, `git.pull`, `git.log`.
- **Implementation:** Shells out to git commands.
- **Dependencies:** Git CLI.
- **Status:** Functional but simple.
- **Limitations:** `git.push` builds a shell command using the message argument; this should be hardened or removed for production-grade CLI safety.

### `tests/static.test.js`

- **Responsibility:** Local architecture contract tests.
- **Public API:** `npm test` runs `node --test tests/*.test.js`.
- **Implementation:** Reads backend source files and CLI command modules; checks service registration, action constant coverage, manifest action uniqueness, and CLI manifest implementation.
- **Dependencies:** Node built-in test runner.
- **Status:** Implemented.
- **Limitations:** Regex-based static parsing; not a substitute for runtime or integration tests.

### `tests/integration.stub.js`

- **Responsibility:** Placeholder for future integration tests.
- **Public API:** Running file prints guidance.
- **Implementation:** Logs planned tests and CLI commands.
- **Dependencies:** Node.
- **Status:** Stub only.
- **Limitations:** Does not test live Worker/App Script path.

---

## 5. Service Registry

### Registration Process

`ServiceRegistry.initialize()` lazily registers service globals. Current registration order:

1. `System`
2. `Drive`
3. `Docs`
4. `Sheets`
5. `Gmail`
6. `Calendar`
7. `Forms`

Each service must expose:

```javascript
service.meta.name
service.meta.actions
service.handle(action, data)
```

`_register(service)` stores the service by name and indexes every `meta.actions[].name` to the service object.

### Discovery Mechanism

The registry provides:

- `list()` → service names.
- `describe()` → service manifests.
- `actions()` → all indexed action names.
- `resolve(action)` → owning service for action.
- `get(name)` → service by service name.

`system.describe` uses this to return dynamic service/action discovery information.

### Lifecycle

- Registry is initialized lazily on first lookup/list/describe/actions call.
- Once `initialized` is true, repeated calls reuse `_services` and `_actionIndex`.
- There is no unregister/reload mechanism yet.

### Current Services

| Service | Actions |
|---------|---------|
| System | `ping`, `system.describe`, `system.health` |
| Drive | `drive.list`, `drive.search`, `drive.read`, `drive.createFolder`, `drive.rename`, `drive.move`, `drive.delete` |
| Docs | `docs.create`, `docs.read`, `docs.append`, `docs.replace`, `docs.list` |
| Sheets | `sheets.create`, `sheets.list`, `sheets.listTabs`, `sheets.read`, `sheets.write`, `sheets.append`, `sheets.clear` |
| Gmail | `gmail.send`, `gmail.list`, `gmail.read`, `gmail.search`, `gmail.draft`, `gmail.reply`, `gmail.trash` |
| Calendar | `calendar.list`, `calendar.create`, `calendar.read`, `calendar.update`, `calendar.delete` |
| Forms | `forms.list`, `forms.read`, `forms.responses` |

---

## 6. AI OS Design

### How GPT Interacts With the System

GPT should never call Google Apps Script directly. GPT Actions should call the Cloudflare Worker endpoint with:

- `X-API-Key` header.
- JSON body containing `{ "action": "service.action", "data": { ... } }` for POST.
- Query string containing `action` and parameters for GET where appropriate.

GPT should discover capabilities through `system.describe` once the OpenAPI/GPT layer supports dynamic or semi-dynamic capability discovery.

### Cloudflare Worker Responsibilities

- Serve as public ingress.
- Enforce `X-API-Key` authentication.
- Hide Apps Script URL from clients.
- Inject `_secret` derived from Worker `INTERNAL_SECRET`.
- Handle CORS.
- Normalize gateway errors.
- Future: rate limiting, request IDs, caching, structured logs, abuse protection.

### Google Apps Script Responsibilities

- Normalize HTTP requests.
- Validate internal secret.
- Route action to service.
- Execute business logic through native Google Workspace APIs.
- Enforce workspace permissions.
- Return standard response envelope.

### Transport Layer

Transport is JSON over HTTPS:

```json
{
  "action": "docs.create",
  "data": {
    "title": "Example",
    "body": "Hello"
  }
}
```

Responses use:

```json
{
  "status": "success|error|warning",
  "code": 200,
  "message": "Human-readable message",
  "data": {},
  "timestamp": "ISO-8601"
}
```

### Business Logic Separation

- Worker does edge/security/proxy work only.
- Main/Router do transport normalization and dispatch only.
- Services own business logic.
- Shared concerns live in infrastructure modules.

### Future Kernel Preparation

The current Registry/action model prepares the project for a future Kernel service. The Kernel should not replace services; it should orchestrate them by action contracts. Recommended Kernel responsibilities:

- Multi-step plans.
- Transaction-like orchestration with compensating actions.
- Human approval checkpoints.
- Cross-service workflows.
- Policy enforcement.
- Audit trails.

---

## 7. Integrations

### Google Workspace

Current implementation:

- Drive: implemented.
- Docs: implemented.
- Sheets: implemented.
- Gmail: implemented.
- Calendar: implemented.
- Forms: implemented for read/list/responses.

Planned / remaining:

- Contacts.
- Slides if appropriate.

Risks:

- Gmail and Calendar write/delete actions need explicit launch guardrails.
- Apps Script quotas and 6-minute execution limit constrain long-running workflows.
- Workspace boundary depends heavily on `CONFIG.ROOT_FOLDER_ID`.

### Cloudflare Workers

Current implementation:

- Worker gateway implemented.
- Wrangler config present.
- Worker package has dev/deploy scripts.

Remaining:

- Rate limiting implemented; tune `RATE_LIMIT_PER_MINUTE` for production traffic.
- Request IDs.
- Response caching for read-only endpoints.
- Better method handling.
- Live deployment verification.

### Git / GitHub

Current implementation:

- Git CLI helper commands exist locally.
- No GitHub service/adapter is implemented yet.

Remaining:

- GitHub service for repo/issue/PR management.
- GitHub auth strategy.
- OpenAPI exposure policy.

### Dropbox

Current implementation:

- No Dropbox adapter implemented.

Remaining:

- OAuth/token setup documentation.
- Adapter boundary.
- File list/read/download/upload operations.

### Notion

Current implementation:

- No Notion adapter implemented.

Remaining:

- Integration token setup documentation.
- Page/database read/write service.
- Schema and permission model.

### Other Integrations

Future roadmap mentions Microsoft 365, Slack, Discord, Stripe, and other enterprise modules. These should remain placeholders until V1 boundary is complete.

---

## 8. Configuration

### Environment Variables / Secrets

#### Worker secrets

| Secret | Required | Purpose |
|--------|----------|---------|
| `TKPRO_API_KEY` | Yes | Client/GPT authentication header validation. |
| `APPS_SCRIPT_URL` | Yes | Target Apps Script Web App URL. |
| `INTERNAL_SECRET` | Yes for production | Secret injected into forwarded request as `_secret`; must match Apps Script Script Property. |

#### Apps Script Script Properties

| Property | Required | Purpose |
|----------|----------|---------|
| `INTERNAL_SECRET` | Yes for production | Validates that requests came through Worker. If absent, Auth permits open mode with warning. |

#### CLI local config

`.tk-config.json` in repo root, never committed:

```json
{
  "workerUrl": "https://your-worker.workers.dev",
  "apiKey": "your-api-key"
}
```

Alternative CLI env vars:

```bash
TKPRO_WORKER_URL
TKPRO_API_KEY
```

### Config Files

| File | Purpose |
|------|---------|
| `backend/Config.gs` | Backend runtime config. |
| `backend/appsscript.json` | Apps Script manifest and OAuth scopes. |
| `worker/wrangler.jsonc` | Worker deployment config. |
| `worker/package.json` | Worker npm scripts. |
| `package.json` | Root test script. |
| `tk.commands.json` | CLI command manifest. |

### Build Process

There is no compiled backend build. Source is pushed directly to Apps Script via `clasp`.

Worker is deployed via Wrangler.

Node tests run directly via Node built-in test runner.

### Deployment Process

1. Install and authenticate `clasp`.
2. Link/create Apps Script project.
3. Push backend.
4. Deploy Apps Script web app version.
5. Copy Apps Script deployment URL.
6. Install/authenticate Wrangler.
7. Set Worker secrets: `TKPRO_API_KEY`, `APPS_SCRIPT_URL`, `INTERNAL_SECRET`.
8. Set Apps Script Script Property: `INTERNAL_SECRET`.
9. Deploy Worker.
10. Configure CLI `.tk-config.json` or env vars.
11. Verify with `node scripts/tk.js ping`, `health`, `describe`.
12. Only after OpenAPI exists, configure GPT Actions.

---

## 9. Current Version Status

### Completed Features

- Bootstrap project structure.
- Cloudflare Worker gateway foundation.
- Apps Script backend foundation.
- Main/Router/Registry architecture.
- Self-describing service manifest pattern.
- Standard response envelope.
- Validation helpers.
- Logging abstraction.
- Workspace permission checks.
- System service.
- Drive service.
- Docs service.
- Sheets service.
- Gmail service.
- Calendar service.
- Forms service.
- Modular CLI foundation.
- Human-readable docs.
- Static contract tests.

### Partially Completed Features

- Security: Worker API key, Worker-required `INTERNAL_SECRET`, and Apps Script fail-closed secret validation are implemented; production still depends on correct manual secret configuration.
- Testing: Static tests, optional live integration tests, and Apps Script tests exist; deployed live checks require `TKPRO_WORKER_URL` and `TKPRO_API_KEY`.
- Documentation: Useful docs exist, but GPT Actions/OpenAPI, Worker Guide, Apps Script Guide, and Folder Structure docs are still TODO.
- CLI: Useful commands and launch doctor exist, but no init wizard, remote test command, logs command, or robust arg parsing.
- Deployment: Push/deploy helpers exist, but full deployment remains manual.

### TODOs

Priority TODOs from repository and audit:

1. Validate/import `docs/openapi.yaml` in the Custom GPT builder.
2. Create GPT Actions manifest/instructions.
3. Run live integration tests against the deployed Worker.
4. Tune Worker rate limiting for production traffic.
5. Expand request ID tracking into response envelopes and service logs.
6. Add Contacts service.
7. Evaluate/add Slides service.
8. Add GitHub adapter.
9. Add Dropbox adapter.
10. Add Notion adapter.
11. Add CLI `init`, `test`, and `logs` commands.
12. Add stronger guardrails for destructive/sensitive actions.

### Known Bugs / Risks

- Apps Script `INTERNAL_SECRET` missing causes auth failure while `CONFIG.REQUIRE_INTERNAL_SECRET` is true.
- Live integration tests require deployed Worker credentials and are skipped locally when credentials are absent.
- `Config.gs` includes a hardcoded root Drive folder ID.
- Calendar delete is permanent/destructive.
- Gmail send/reply/trash can have real-world impact.
- Static tests are regex-based and can miss complex syntax changes.
- Git CLI command interpolation should be hardened.

### Technical Debt

- No schema validation layer.
- `ActionPolicy` provides central confirmation gates; future work should add richer policy/approval workflows.
- Worker rate limiting exists; production limit needs tuning and observability.
- Worker request IDs are forwarded to Apps Script and returned as headers; response envelopes and service-level logs should be expanded next.
- No real OpenAPI contract.
- No generated docs from service manifests.
- No plugin/adapter abstraction for non-Google integrations yet.
- No deployment state verifier.

---

## 10. Engineering Decisions

### Apps Script as Backend

Chosen because it provides native Google Workspace access without maintaining a traditional server. It is well-suited for Drive/Docs/Sheets/Gmail/Calendar automation but constrained by quotas, execution limits, and deployment mechanics.

### Cloudflare Worker as Gateway

Chosen to protect the Apps Script URL, enforce API key auth at the edge, handle CORS, and centralize future gateway concerns like rate limiting and caching.

### Registry-Based Routing

Chosen so Router does not need action-specific logic. Services declare actions in manifests, and Registry indexes them. This supports future GPT capability discovery.

### Self-Describing Services

Each service has metadata: name, version, description, actions, and params. This enables `system.describe` and future generated OpenAPI/GPT actions.

### Standard Response Envelope

All service responses use the same envelope to simplify GPT parsing and future client integrations.

### Non-Destructive Defaults

Drive delete moves to trash rather than permanently deleting, aligning with the constitution's "never overwrite/destroy user data carelessly" principle. Calendar delete is an exception and needs guardrails.

### CLI Manifest + Modular Commands

`tk.commands.json` separates command listing from implementation modules, preserving extensibility.

---

## 11. Future Roadmap

### Immediate Launch War Mode

1. Fix production secret documentation and enforcement.
2. Generate OpenAPI schema from current actions.
3. Configure a staging Custom GPT using read-only actions first.
4. Implement live integration tests.
5. Harden Worker with rate limiting and request IDs.
6. Add action safety tiers: read-only, write, destructive, external-send.

### V1 Completion

- Contacts service.
- Slides service decision/implementation.
- GitHub adapter.
- Dropbox adapter.
- Notion adapter.
- GPT Action builder validation and production instructions.
- Worker Guide and Apps Script Guide.
- CLI setup wizard.
- Expanded service-by-service integration test coverage.

### V2+ Evolution

- Kernel orchestration engine.
- Cross-service workflows.
- Human approval flows.
- Policy engine.
- Audit logs.
- Knowledge/Projects/CRM/Finance/Media services.
- External SaaS adapters.
- Dynamic capability discovery by GPT.
- Autonomous planning with safety gates.

---

## 12. Code Quality Assessment

### Architectural Strengths

- Clear layered architecture.
- Router separated from service business logic.
- Services are self-describing.
- Common response envelope.
- Reusable validation/logging/permissions modules.
- Cloudflare Worker isolates GPT/client ingress from Apps Script backend.
- CLI has one entry point and modular commands.
- Static tests now protect several architectural contracts.

### Weaknesses

- Registry still has manual service registration.
- OpenAPI schema exists, but has not been validated/imported in the GPT builder.
- Auth is configured to fail closed when `CONFIG.REQUIRE_INTERNAL_SECRET` is true; keep this enabled in production.
- Live integration tests exist but are not a substitute for full service-by-service production verification.
- Sensitive actions are protected by `ActionPolicy`; expand policy metadata and user-facing approval UX before broad production use.
- Config is not fully environment-driven.
- Documentation is incomplete for launch operators.

### Coupling Issues

- Services depend directly on Apps Script native APIs, which is acceptable for Apps Script but makes offline tests harder.
- Permission enforcement is Drive-root-centric and must be carefully extended for non-Drive integrations.
- CLI system commands couple to Worker response envelope but do not validate schema.

### Scalability Concerns

- Apps Script execution time and quotas limit long-running workflows.
- No async job model.
- No pagination/cursors for all list/search endpoints.
- No request tracing for distributed debugging.
- No caching for read-heavy endpoints.
- Basic Worker rate limiting exists; production needs durable/observable throttling if traffic grows.

### Recommended Improvements

1. Add a generated OpenAPI exporter using service manifests so `docs/openapi.yaml` does not drift.
2. Expand policy metadata per action: `risk`, `requiresConfirmation`, `readOnly`, `destructive`, and user-facing approval copy.
3. Add `RequestContext` with request ID, actor, source, timestamp.
4. Move deployment-specific config to Script Properties.
5. Add deployment doctor checks for required secrets.
6. Expand request IDs into response envelopes and production-grade rate limit observability.
7. Expand live integration tests across each enabled service.
8. Add adapter interface for external integrations.
9. Add CLI `init` and `doctor` commands.
10. Add structured error codes.

---

## 13. Launch Readiness

### Production Readiness Assessment

**Current verdict: Not production-ready as a GPT Action.**

It is suitable for continued development and controlled staging after deployment. It should not be connected to a production business GPT with write/destructive actions enabled yet.

### Blocking Items Before GPT Launch

1. Validate/import the generated OpenAPI schema in the Custom GPT builder.
2. Keep `INTERNAL_SECRET` configured in both Worker and Apps Script.
3. Run CLI launch doctor and live integration tests against the deployed Worker.
4. Tune Worker rate limiting.
5. Expand request IDs/tracing into response envelopes and service logs.
6. Validate `ActionPolicy` approval UX in GPT builder for Gmail, Calendar delete, Drive move/delete, Docs replace, Sheets write/clear.
7. Verify OAuth scopes and actual deployed Apps Script permissions.

### Suggested Launch Sequence

#### Stage 1: Backend Staging

- Deploy Apps Script.
- Deploy Worker.
- Configure all secrets.
- Verify CLI: `ping`, `health`, `describe`.
- Run Apps Script `runAllTests`.

#### Stage 2: Read-Only GPT

Expose only:

- `ping`
- `system.health`
- `system.describe`
- `drive.list`
- `drive.search`
- `drive.read`
- `docs.read`
- `docs.list`
- `sheets.read`
- `sheets.list`
- `calendar.list`
- `forms.list`
- `forms.read`

#### Stage 3: Controlled Writes

Add one group at a time:

- Docs create/append.
- Sheets append/write.
- Calendar create/update.
- Drive create folder/rename.

#### Stage 4: High-Risk Actions

Only after policy/approval/logging:

- Gmail send/reply/trash.
- Drive move/delete.
- Calendar delete.
- Sheets clear.
- Docs replace.

---

## Chief Architect Continuation Notes

If continuing development immediately, start with this priority order:

1. Validate/import `docs/openapi.yaml` in the Custom GPT builder.
2. Expand action risk metadata into service manifests/OpenAPI extensions.
3. Expand request ID propagation into response envelopes and service logs.
4. Expand integration tests for enabled services.
5. Create GPT launch guide.
6. Add Contacts and GitHub only after launch safety is under control.

Do **not** begin broad future integrations before the GPT launch path is safe, documented, and tested.
