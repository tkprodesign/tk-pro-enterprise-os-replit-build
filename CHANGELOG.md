# Changelog

All notable changes to TK Pro Enterprise OS are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [0.4.0] — 2026-07-07

### Added
- **Docs Service** (`Docs.gs`) — full Google Docs integration: `docs.create`, `docs.read`, `docs.append`, `docs.replace`, `docs.list`
- **Sheets Service** (`Sheets.gs`) — full Google Sheets integration: `sheets.create`, `sheets.list`, `sheets.listTabs`, `sheets.read`, `sheets.write`, `sheets.append`, `sheets.clear`
- **Gmail Service** (`Gmail.gs`) — full Gmail integration: `gmail.send`, `gmail.list`, `gmail.read`, `gmail.search`, `gmail.draft`, `gmail.reply`, `gmail.trash`
- **Calendar Service** (`Calendar.gs`) — full Google Calendar integration: `calendar.list`, `calendar.create`, `calendar.read`, `calendar.update`, `calendar.delete`
- **Forms Service** (`Forms.gs`) — Google Forms integration: `forms.list`, `forms.read`, `forms.responses`
- **Registry-based Router** — `Router.gs` now resolves actions dynamically through `ServiceRegistry.resolve()` — no hardcoded switch cases
- **Action index** in `ServiceRegistry.gs` — O(1) action-to-service lookup
- **`system.health` action** — lightweight health check endpoint
- **Drive v1.1** — added `drive.search`, `drive.read`, `drive.createFolder`, `drive.rename`, `drive.move`, `drive.delete` — all previously planned, now implemented
- **Modular CLI** — `scripts/tk.js` entry point with `scripts/commands/` directory; commands: `ping`, `status`, `describe`, `health`, `deploy.backend`, `deploy.worker`, `deploy.all`, `git.*`
- **Test suite** (`Test.gs`) — `TestRunner` framework with full coverage of Helpers, Validation, Constants, ServiceRegistry, System, and Router; run via `runAllTests()`
- **MIME type constants** in `Constants.gs`
- **`system.describe`** now also returns full action list
- **Validation methods** — `email()`, `date()`, `oneOf()`, `range()`, `object()` added
- **Helpers** — `clamp()`, `truncate()`, `toQueryString()` added
- **Logger** — `debug()` level added; errors always logged regardless of CONFIG.LOGGING flag
- **Worker improvements** — CORS pre-flight handling, GET query string forwarding, `APPS_SCRIPT_URL` env var, structured error envelope

### Changed
- `ServiceRegistry.gs` — services now self-register their action names; registry builds an action index on init
- `Router.gs` — fully registry-driven; handles `ping` as a built-in; delegates everything else via `service.handle(action, data)`
- `Systems.gs` — renamed constant `System` implements `handle()` dispatcher
- `Config.gs` — added `DEFAULT_CALENDAR_ID`, `DEFAULT_PAGE_SIZE`, `MAX_PAGE_SIZE`
- `Constants.gs` — added all new action identifiers, MIME constants, additional HTTP codes
- `Response.gs` — `object()` retained for backward compatibility; `_build()` private factory extracted
- `Logger.gs` — private `_write()` extracted; errors bypass LOGGING flag
- `Auth.gs` — documented that Worker is the auth boundary; extension points clearly annotated
- `worker/src/index.js` — `APPS_SCRIPT_URL` sourced from env var; CORS headers on all responses
- `README.md` — comprehensive project documentation
- `tk.commands.json` — updated manifest to match CLI implementation

---

## [0.3.0] — prior

### Added
- Service Registry (`ServiceRegistry.gs`)
- System Service (`Systems.gs`)
- Drive Service (`Drive.gs`) — `drive.list` only
- Permissions, Validation, Auth modules
- Response system, Logger, Helpers

---

## [0.2.0] — prior

### Added
- Bootstrap script
- Worker skeleton
- Apps Script entry point (Main.gs, Router.gs)

---

## [0.1.0] — prior

### Added
- Initial project scaffolding
- GitHub repository
- Cloudflare Worker skeleton
- Apps Script skeleton
