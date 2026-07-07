# TK Pro Enterprise OS — TODO

## V1 Remaining

### Services
- [ ] **Contacts** — Google Contacts read/search (`contacts.list`, `contacts.search`, `contacts.read`)
- [ ] **Slides** — Google Slides read/create if appropriate
- [ ] **GitHub** — Repo/issue/PR management (separate integration adapter)
- [ ] **Dropbox** — File listing and download (separate integration adapter)
- [ ] **Notion** — Page/database read/write (separate integration adapter)

### Backend
- [ ] Update `backend/appsscript.json` with full OAuth scopes (Drive, Docs, Sheets, Gmail, Calendar, Forms)
- [ ] Add `backend/Contacts.gs` service
- [ ] Add `backend/Slides.gs` service (assess feasibility)

### Infrastructure
- [ ] Add rate limiting to Cloudflare Worker
- [ ] Add request ID tracking (trace header Worker → Apps Script → response)
- [ ] Add response caching for read-only endpoints in Worker

### CLI
- [ ] `node scripts/tk.js test` — trigger `runAllTests()` remotely via `drive.list` smoke test
- [ ] `node scripts/tk.js logs` — tail Worker logs via wrangler
- [ ] Interactive setup wizard (`node scripts/tk.js init`)

### Documentation
- [x] OpenAPI spec (`docs/openapi.yaml`)
- [ ] Validate/import GPT Actions schema in Custom GPT builder
- [ ] GPT Actions manifest/instructions
- [ ] Worker Guide (`docs/WORKER.md`)
- [ ] Apps Script Guide (`docs/APPS_SCRIPT.md`)
- [ ] Folder Structure doc (`docs/FOLDER_STRUCTURE.md`)

### Testing
- [x] Integration test runner in `tests/` directory
- [ ] Test for each new service (Contacts, GitHub, Dropbox, Notion)
- [ ] Mock service for offline testing

---

## V2+ Roadmap

- [ ] **Kernel** — Cross-service orchestration engine
- [ ] **Finance** service
- [ ] **CRM** service
- [ ] **Projects** service
- [ ] **Knowledge** service
- [ ] **Media** service
- [ ] Microsoft 365 adapter
- [ ] Slack adapter
- [ ] Discord adapter
- [ ] Stripe adapter
- [ ] AI discovery engine — GPT discovers capabilities dynamically from the registry

---

## Known Limitations

- Apps Script has a 6-minute execution limit per request — long-running operations (e.g. bulk email) must be chunked
- Apps Script web app URL changes on each new versioned deployment — Worker must be updated
- `FormApp` API does not support form creation programmatically — `forms.create` is not implemented
- `GmailApp.sendEmail` uses the authenticated user's address — custom "from" addresses require Gmail alias setup
