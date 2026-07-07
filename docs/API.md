# TK Pro Enterprise OS — API Reference

All requests go through the Cloudflare Worker endpoint.

## Authentication

Every request must include the API key header:

```
X-API-Key: <your-api-key>
```

Requests without a valid key receive:
```json
{ "status": "error", "code": 401, "message": "Unauthorized" }
```

---

## Request Formats

### GET
```
GET /?action=<action>&<param>=<value>
```

### POST (preferred)
```json
{
  "action": "<action>",
  "data":   { ... }
}
```

### Safety confirmations

High-impact actions such as `gmail.send`, `gmail.reply`, `gmail.trash`, `drive.move`, `drive.delete`, `calendar.delete`, `docs.replace`, `sheets.write`, and `sheets.clear` require explicit user approval. Re-submit these actions with `data.confirm=true` only after the user confirms the operation.

### Response Envelope
```json
{
  "status":    "success",
  "code":      200,
  "message":   "Human description.",
  "data":      { },
  "timestamp": "2026-07-07T12:00:00.000Z"
}
```

---

## System

### `ping`
Verify the OS is online.
```json
{ "action": "ping" }
```

### `system.describe`
Return all services and actions.
```json
{ "action": "system.describe" }
```

### `system.health`
Lightweight health check.
```json
{ "action": "system.health" }
```

---

## Drive

### `drive.list`
```json
{ "action": "drive.list", "data": { "folderId": "optional" } }
```

### `drive.search`
```json
{ "action": "drive.search", "data": { "query": "report", "mimeType": "optional" } }
```

### `drive.read`
```json
{ "action": "drive.read", "data": { "fileId": "required" } }
```

### `drive.createFolder`
```json
{ "action": "drive.createFolder", "data": { "name": "Q3 Reports", "parentId": "optional" } }
```

### `drive.rename`
```json
{ "action": "drive.rename", "data": { "fileId": "required", "name": "New Name" } }
```

### `drive.move`
```json
{ "action": "drive.move", "data": { "fileId": "required", "destinationId": "required" } }
```

### `drive.delete`
Moves to trash (non-destructive).
```json
{ "action": "drive.delete", "data": { "fileId": "required" } }
```

---

## Docs

### `docs.create`
```json
{ "action": "docs.create", "data": { "title": "Meeting Notes", "body": "optional", "folderId": "optional" } }
```

### `docs.read`
Returns full plain-text content.
```json
{ "action": "docs.read", "data": { "documentId": "required" } }
```

### `docs.append`
```json
{ "action": "docs.append", "data": { "documentId": "required", "text": "New paragraph." } }
```

### `docs.replace`
```json
{ "action": "docs.replace", "data": { "documentId": "required", "find": "old text", "replace": "new text" } }
```

### `docs.list`
```json
{ "action": "docs.list", "data": { "folderId": "optional" } }
```

---

## Sheets

### `sheets.create`
```json
{ "action": "sheets.create", "data": { "title": "Budget 2026", "folderId": "optional" } }
```

### `sheets.list`
```json
{ "action": "sheets.list", "data": { "folderId": "optional" } }
```

### `sheets.listTabs`
```json
{ "action": "sheets.listTabs", "data": { "spreadsheetId": "required" } }
```

### `sheets.read`
```json
{ "action": "sheets.read", "data": { "spreadsheetId": "required", "range": "Sheet1!A1:Z" } }
```

### `sheets.write`
```json
{
  "action": "sheets.write",
  "data": {
    "spreadsheetId": "required",
    "range": "Sheet1!A1:B2",
    "values": [["Name", "Score"], ["Alice", 95]]
  }
}
```

### `sheets.append`
```json
{
  "action": "sheets.append",
  "data": {
    "spreadsheetId": "required",
    "sheetName": "Sheet1",
    "values": [["2026-07-07", "Revenue", 5000]]
  }
}
```

### `sheets.clear`
```json
{ "action": "sheets.clear", "data": { "spreadsheetId": "required", "range": "Sheet1!A2:Z" } }
```

---

## Gmail

### `gmail.send`
```json
{
  "action": "gmail.send",
  "data": {
    "to":      "recipient@example.com",
    "subject": "Weekly Report",
    "body":    "Please find attached…",
    "cc":      "optional@example.com",
    "isHtml":  false
  }
}
```

### `gmail.list`
```json
{ "action": "gmail.list", "data": { "label": "optional", "maxResults": 20 } }
```

### `gmail.read`
```json
{ "action": "gmail.read", "data": { "messageId": "required" } }
```

### `gmail.search`
Uses Gmail query syntax.
```json
{ "action": "gmail.search", "data": { "query": "from:boss@company.com is:unread", "maxResults": 10 } }
```

### `gmail.draft`
```json
{ "action": "gmail.draft", "data": { "to": "required", "subject": "required", "body": "required" } }
```

### `gmail.reply`
```json
{ "action": "gmail.reply", "data": { "threadId": "required", "body": "Thanks for your message." } }
```

### `gmail.trash`
```json
{ "action": "gmail.trash", "data": { "threadId": "required" } }
```

---

## Calendar

### `calendar.list`
```json
{
  "action": "calendar.list",
  "data": {
    "startDate":  "2026-07-01",
    "endDate":    "2026-07-31",
    "maxResults": 20,
    "calendarId": "primary"
  }
}
```

### `calendar.create`
```json
{
  "action": "calendar.create",
  "data": {
    "title":       "Team Standup",
    "startTime":   "2026-07-08T09:00:00",
    "endTime":     "2026-07-08T09:30:00",
    "description": "optional",
    "location":    "optional",
    "guests":      ["colleague@example.com"]
  }
}
```

### `calendar.read`
```json
{ "action": "calendar.read", "data": { "eventId": "required", "calendarId": "primary" } }
```

### `calendar.update`
```json
{
  "action": "calendar.update",
  "data": {
    "eventId":   "required",
    "title":     "Updated Title",
    "startTime": "optional",
    "endTime":   "optional"
  }
}
```

### `calendar.delete`
```json
{ "action": "calendar.delete", "data": { "eventId": "required" } }
```

---

## Forms

### `forms.list`
```json
{ "action": "forms.list", "data": { "folderId": "optional" } }
```

### `forms.read`
Returns form structure and question definitions.
```json
{ "action": "forms.read", "data": { "formId": "required" } }
```

### `forms.responses`
```json
{ "action": "forms.responses", "data": { "formId": "required", "maxResults": 100 } }
```

---

## Error Codes

| Code | Meaning |
|------|---------|
| 400  | Bad Request — missing or invalid parameter |
| 401  | Unauthorized — invalid or missing API key |
| 403  | Forbidden — insufficient permissions |
| 404  | Not Found — resource does not exist |
| 500  | Internal Server Error — unhandled exception |
| 502  | Gateway Error — Worker could not reach Apps Script |
