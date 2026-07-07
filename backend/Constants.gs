/**
 * ============================================================
 * TK Pro Enterprise OS
 * Version: 0.4.0
 * File: Constants.gs
 * ============================================================
 */

// ─── HTTP Status Codes ───────────────────────────────────────

const HTTP = Object.freeze({
  OK:                    200,
  CREATED:               201,
  NO_CONTENT:            204,
  BAD_REQUEST:           400,
  UNAUTHORIZED:          401,
  FORBIDDEN:             403,
  NOT_FOUND:             404,
  METHOD_NOT_ALLOWED:    405,
  CONFLICT:              409,
  UNPROCESSABLE_ENTITY:  422,
  INTERNAL_SERVER_ERROR: 500,
  NOT_IMPLEMENTED:       501
});

// ─── Response Statuses ───────────────────────────────────────

const STATUS = Object.freeze({
  SUCCESS: "success",
  ERROR:   "error",
  WARNING: "warning"
});

// ─── Action Identifiers ──────────────────────────────────────

const ACTIONS = Object.freeze({

  // ── System ────────────────────────────────────────────────
  PING:              "ping",
  SYSTEM_DESCRIBE:   "system.describe",
  SYSTEM_HEALTH:     "system.health",

  // ── Drive ─────────────────────────────────────────────────
  DRIVE_LIST:          "drive.list",
  DRIVE_SEARCH:        "drive.search",
  DRIVE_READ:          "drive.read",
  DRIVE_CREATE_FOLDER: "drive.createFolder",
  DRIVE_RENAME:        "drive.rename",
  DRIVE_MOVE:          "drive.move",
  DRIVE_DELETE:        "drive.delete",

  // ── Docs ──────────────────────────────────────────────────
  DOCS_CREATE:  "docs.create",
  DOCS_READ:    "docs.read",
  DOCS_APPEND:  "docs.append",
  DOCS_LIST:    "docs.list",
  DOCS_REPLACE: "docs.replace",

  // ── Sheets ────────────────────────────────────────────────
  SHEETS_CREATE:     "sheets.create",
  SHEETS_READ:       "sheets.read",
  SHEETS_WRITE:      "sheets.write",
  SHEETS_APPEND:     "sheets.append",
  SHEETS_CLEAR:      "sheets.clear",
  SHEETS_LIST:       "sheets.list",
  SHEETS_LIST_TABS:  "sheets.listTabs",

  // ── Gmail ─────────────────────────────────────────────────
  GMAIL_SEND:    "gmail.send",
  GMAIL_LIST:    "gmail.list",
  GMAIL_READ:    "gmail.read",
  GMAIL_SEARCH:  "gmail.search",
  GMAIL_DRAFT:   "gmail.draft",
  GMAIL_REPLY:   "gmail.reply",
  GMAIL_TRASH:   "gmail.trash",

  // ── Calendar ──────────────────────────────────────────────
  CALENDAR_LIST:    "calendar.list",
  CALENDAR_CREATE:  "calendar.create",
  CALENDAR_READ:    "calendar.read",
  CALENDAR_UPDATE:  "calendar.update",
  CALENDAR_DELETE:  "calendar.delete",

  // ── Forms ─────────────────────────────────────────────────
  FORMS_LIST:       "forms.list",
  FORMS_READ:       "forms.read",
  FORMS_RESPONSES:  "forms.responses"

});

// ─── MIME Types ──────────────────────────────────────────────

const MIME = Object.freeze({
  FOLDER:      "application/vnd.google-apps.folder",
  DOCUMENT:    "application/vnd.google-apps.document",
  SPREADSHEET: "application/vnd.google-apps.spreadsheet",
  FORM:        "application/vnd.google-apps.form",
  PRESENTATION:"application/vnd.google-apps.presentation",
  PDF:         "application/pdf"
});
