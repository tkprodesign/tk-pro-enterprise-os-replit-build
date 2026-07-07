# TK Pro Enterprise OS — Architecture

## Overview

TK Pro Enterprise OS is a modular AI Operating System that bridges a natural-language AI interface (ChatGPT) with enterprise backend services (Google Workspace, GitHub, Dropbox, Notion).

The OS follows a layered architecture:

```
┌──────────────────────────────────────────────────────┐
│                ChatGPT / GPT Actions                 │  ← AI Interface
└──────────────────────┬───────────────────────────────┘
                       │ HTTPS + X-API-Key
┌──────────────────────▼───────────────────────────────┐
│              Cloudflare Worker                        │  ← Gateway Layer
│  • API key enforcement (X-API-Key)                   │
│  • CORS handling                                     │
│  • GET query-string forwarding                       │
│  • Error normalisation                               │
└──────────────────────┬───────────────────────────────┘
                       │ HTTPS → Apps Script URL
┌──────────────────────▼───────────────────────────────┐
│              Google Apps Script                       │  ← Backend Layer
│                                                      │
│  Main.gs        — HTTP entry point (doGet/doPost)    │
│  Router.gs      — Registry-based action dispatcher   │
│  ServiceRegistry.gs — Dynamic service & action index │
│                                                      │
│  ┌───────────────────────────────────────────────┐   │
│  │               Services                        │   │
│  │  System    Drive    Docs    Sheets             │   │
│  │  Gmail     Calendar Forms                     │   │
│  └───────────────────────────────────────────────┘   │
│                                                      │
│  Infrastructure                                      │
│  Config.gs  Constants.gs  Auth.gs  Permissions.gs   │
│  Validation.gs  Response.gs  Logger.gs  Helpers.gs  │
└──────────────────────────────────────────────────────┘
```

---

## Request Lifecycle

```
1.  Client sends HTTPS request with X-API-Key header
2.  Cloudflare Worker validates key
3.  Worker proxies request to Apps Script URL
4.  Main.gs (doGet/doPost) normalises the request object
5.  Router.gs calls Auth.validate()
6.  Router checks for built-in actions (ping)
7.  Router calls ServiceRegistry.resolve(action)
8.  Registry returns the owning service
9.  Router calls service.handle(action, data)
10. Service validates inputs, executes business logic
11. Service returns Response.success() or Response.error()
12. Response envelope returned to Worker → Client
```

---

## Service Standard

Every service must implement:

```javascript
const MyService = {

  meta: {
    name:        "MyService",          // unique identifier
    version:     "1.0.0",             // semver
    description: "What this does.",
    actions: [
      { name: "myservice.action", description: "...", params: ["..."] }
    ]
  },

  handle(action, data = {}) {
    switch (action) {
      case ACTIONS.MY_ACTION: return this.myAction(data);
      default: return Response.error(`Unknown action: ${action}`, HTTP.BAD_REQUEST);
    }
  },

  myAction(data = {}) {
    // 1. Validate
    // 2. Execute
    // 3. Log
    // 4. Return Response.success() or Response.error()
  }

};
```

---

## Response Envelope

All responses use the standard envelope:

```json
{
  "status":    "success | error | warning",
  "code":      200,
  "message":   "Human-readable message.",
  "data":      { },
  "timestamp": "2026-07-07T12:00:00.000Z"
}
```

---

## Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| Apps Script as backend | No server infrastructure required; deep native Google Workspace integration |
| Cloudflare Worker as gateway | Enforces auth at the edge; decouples AI interface from backend URL |
| Registry-based routing | Services are self-describing; Router never needs to be modified to add new services |
| Action index in Registry | O(1) action lookup; enables future capability discovery |
| ContentService for responses | Apps Script standard; avoids HtmlService overhead |
| Non-destructive file operations | Drive.delete() trashes rather than permanently deletes |

---

## Planned V1 Extensions

- **Contacts** — Google Contacts read/search
- **Notion** — page/database read/write  
- **GitHub** — repo/issue/PR management
- **Dropbox** — file listing and download

## V2+ Roadmap

- Kernel service — cross-service orchestration
- Finance service
- CRM service
- Projects service
- Knowledge service
- Media service
