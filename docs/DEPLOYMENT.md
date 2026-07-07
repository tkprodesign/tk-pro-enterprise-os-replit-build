# TK Pro Enterprise OS — Deployment Guide

## Overview

The system has two independently deployed components:

| Component | Host | Tool |
|-----------|------|------|
| Backend | Google Apps Script | clasp |
| Gateway | Cloudflare Workers | wrangler |

---

## Backend Deployment (Apps Script)

### First-time setup

1. Install clasp:
   ```bash
   npm install -g @google/clasp
   clasp login
   ```

2. Link to your Apps Script project. If the project exists:
   ```bash
   cd backend
   clasp clone <scriptId>
   ```
   
   Or create a new one:
   ```bash
   cd backend
   clasp create --title "TK Pro Enterprise OS" --type webapp
   ```
   
   This creates `.clasp.json` in `backend/`. **Do not commit this file if it contains your script ID in a public repo.**

3. Push source files:
   ```bash
   clasp push
   # or via CLI:
   node scripts/tk.js deploy.backend
   ```

### Deploying a new version

After every push, create a new deployment in the Apps Script editor:

1. Open the script at [script.google.com](https://script.google.com)
2. **Deploy** → **Manage deployments**
3. Edit the active deployment → **New version** → **Deploy**
4. Copy the new deployment URL

> ⚠️ The deployment URL changes when you create a new versioned deployment.
> Update `APPS_SCRIPT_URL` in Cloudflare if the URL changes.

### Permissions

The Apps Script project requires these OAuth scopes (set in `appsscript.json`):

```json
{
  "oauthScopes": [
    "https://www.googleapis.com/auth/drive",
    "https://www.googleapis.com/auth/documents",
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/gmail.modify",
    "https://www.googleapis.com/auth/calendar",
    "https://www.googleapis.com/auth/forms"
  ]
}
```

Update `backend/appsscript.json` and re-push when scopes change.

---

## Worker Deployment (Cloudflare)

### First-time setup

1. Install wrangler:
   ```bash
   npm install -g wrangler
   wrangler login
   ```

2. Set secrets:
   ```bash
   cd worker
   npx wrangler secret put TKPRO_API_KEY
   # Enter your chosen API key when prompted
   
   npx wrangler secret put APPS_SCRIPT_URL
   # Enter your Apps Script deployment URL
   ```

3. Deploy:
   ```bash
   npx wrangler deploy
   # or via CLI:
   node scripts/tk.js deploy.worker
   ```

### Updating the Worker

```bash
cd worker
# Make changes to src/index.js
npx wrangler deploy
```

### Checking Worker logs

```bash
cd worker
npx wrangler tail
```

---

## Environment Variables

| Variable | Component | Description |
|----------|-----------|-------------|
| `TKPRO_API_KEY` | Worker (secret) | Shared API key for authentication |
| `APPS_SCRIPT_URL` | Worker (secret) | Full Apps Script deployment URL |

---

## Full Deployment Sequence

```bash
# 1. Push backend
node scripts/tk.js deploy.backend

# 2. If the Apps Script URL changed, update the Worker secret:
cd worker && npx wrangler secret put APPS_SCRIPT_URL

# 3. Deploy Worker
node scripts/tk.js deploy.worker

# 4. Verify
node scripts/tk.js ping
node scripts/tk.js describe
```

---

## Rollback

### Backend rollback
In the Apps Script editor:
- **Deploy** → **Manage deployments** → select a previous version

### Worker rollback
```bash
cd worker
npx wrangler rollback
```
