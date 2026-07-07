/**
 * ============================================================
 * TK Pro Enterprise OS
 * Version: 0.4.0
 * File: Config.gs
 * ============================================================
 */

const CONFIG = Object.freeze({

  VERSION:      "0.4.0",
  API_VERSION:  "v1",
  PROJECT_NAME: "TK Pro Enterprise OS",

  // ── Google Drive ─────────────────────────────────────────
  // Replace with your actual root folder ID in Google Drive.
  // This is the workspace root; all operations are scoped to it.
  ROOT_FOLDER_ID: "18YSTxtwPFiueHc2CtvFV2-PtoBh4bgQG",

  // ── Calendar ─────────────────────────────────────────────
  // Use "primary" for the authenticated user's default calendar,
  // or replace with a specific calendar ID.
  DEFAULT_CALENDAR_ID: "primary",

  // ── Behaviour Flags ──────────────────────────────────────
  DEBUG:   true,
  LOGGING: true,

  // Require Apps Script requests to include the Worker-injected internal secret.
  // Keep enabled for production so the Apps Script URL cannot be used directly.
  REQUIRE_INTERNAL_SECRET: true,

  // ── Localisation ─────────────────────────────────────────
  TIMEZONE: "Africa/Lagos",

  // ── Pagination ───────────────────────────────────────────
  // Default maximum number of results returned by list operations.
  DEFAULT_PAGE_SIZE: 50,
  MAX_PAGE_SIZE:     200

});
