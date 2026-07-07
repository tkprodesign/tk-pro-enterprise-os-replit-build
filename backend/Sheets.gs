/**
 * ============================================================
 * TK Pro Enterprise OS
 * Version: 0.4.0
 * File: Sheets.gs
 * ============================================================
 */

const Sheets = {

  meta: {
    name:    "Sheets",
    version: "1.0.0",
    description: "Google Sheets Service — create spreadsheets, read and write data.",

    actions: [
      {
        name:        "sheets.create",
        description: "Creates a new Google Spreadsheet, optionally inside a specified folder.",
        params:      ["title (required)", "folderId (optional)"]
      },
      {
        name:        "sheets.list",
        description: "Lists Google Spreadsheets inside a specified folder.",
        params:      ["folderId (optional)"]
      },
      {
        name:        "sheets.listTabs",
        description: "Lists the sheet tabs inside a spreadsheet.",
        params:      ["spreadsheetId (required)"]
      },
      {
        name:        "sheets.read",
        description: "Reads all values from a named range or sheet tab.",
        params:      ["spreadsheetId (required)", "range (required, e.g. Sheet1!A1:Z)"]
      },
      {
        name:        "sheets.write",
        description: "Overwrites data in a named range.",
        params:      ["spreadsheetId (required)", "range (required)", "values (required, 2D array)"]
      },
      {
        name:        "sheets.append",
        description: "Appends rows of data after the last occupied row in a sheet.",
        params:      ["spreadsheetId (required)", "sheetName (required)", "values (required, 2D array)"]
      },
      {
        name:        "sheets.clear",
        description: "Clears all data from a named range.",
        params:      ["spreadsheetId (required)", "range (required)"]
      }
    ]
  },

  // ─── Dispatcher ──────────────────────────────────────────

  handle(action, data = {}) {
    switch (action) {
      case ACTIONS.SHEETS_CREATE:    return this.create(data);
      case ACTIONS.SHEETS_LIST:      return this.list(data);
      case ACTIONS.SHEETS_LIST_TABS: return this.listTabs(data);
      case ACTIONS.SHEETS_READ:      return this.read(data);
      case ACTIONS.SHEETS_WRITE:     return this.write(data);
      case ACTIONS.SHEETS_APPEND:    return this.append(data);
      case ACTIONS.SHEETS_CLEAR:     return this.clear(data);
      default:
        return Response.error(`Sheets: unknown action "${action}"`, HTTP.BAD_REQUEST);
    }
  },

  // ─── Actions ─────────────────────────────────────────────

  create(data = {}) {
    try {
      Validation.required(data.title, "title");

      const ss = SpreadsheetApp.create(data.title);

      const folderId = data.folderId || CONFIG.ROOT_FOLDER_ID;
      if (folderId) {
        Permissions.requireWorkspaceFolder(folderId);
        const file   = DriveApp.getFileById(ss.getId());
        const folder = DriveApp.getFolderById(folderId);
        file.moveTo(folder);
      }

      LoggerService.info("Sheets.create()", { title: data.title });

      return Response.success(
        {
          spreadsheetId: ss.getId(),
          title:         ss.getName(),
          url:           ss.getUrl()
        },
        `Spreadsheet "${data.title}" created.`
      );
    } catch (e) {
      LoggerService.error("Sheets.create()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  list(data = {}) {
    try {
      const folderId = data.folderId || CONFIG.ROOT_FOLDER_ID;
      Permissions.requireWorkspaceFolder(folderId);

      const folder  = DriveApp.getFolderById(folderId);
      const sheets  = [];
      const iter    = folder.getFilesByType(MIME.SPREADSHEET);

      while (iter.hasNext()) {
        const f = iter.next();
        sheets.push({
          id:          f.getId(),
          name:        f.getName(),
          url:         f.getUrl(),
          lastUpdated: f.getLastUpdated().toISOString()
        });
      }

      LoggerService.info("Sheets.list()", { folderId, count: sheets.length });

      return Response.success(
        { folderId, total: sheets.length, spreadsheets: sheets },
        `${sheets.length} spreadsheet(s) found.`
      );
    } catch (e) {
      LoggerService.error("Sheets.list()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  listTabs(data = {}) {
    try {
      Validation.required(data.spreadsheetId, "spreadsheetId");
      Permissions.requireWorkspaceFile(data.spreadsheetId);

      const ss   = SpreadsheetApp.openById(data.spreadsheetId);
      const tabs = ss.getSheets().map(s => ({
        index:   s.getIndex(),
        name:    s.getName(),
        rows:    s.getLastRow(),
        columns: s.getLastColumn()
      }));

      LoggerService.info("Sheets.listTabs()", { spreadsheetId: data.spreadsheetId });

      return Response.success(
        { spreadsheetId: data.spreadsheetId, tabs },
        `${tabs.length} tab(s) found.`
      );
    } catch (e) {
      LoggerService.error("Sheets.listTabs()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  read(data = {}) {
    try {
      Validation.required(data.spreadsheetId, "spreadsheetId");
      Validation.required(data.range,         "range");
      Permissions.requireWorkspaceFile(data.spreadsheetId);

      const ss     = SpreadsheetApp.openById(data.spreadsheetId);
      const range  = ss.getRange(data.range);
      const values = range.getValues();

      LoggerService.info("Sheets.read()", {
        spreadsheetId: data.spreadsheetId,
        range: data.range,
        rows:  values.length
      });

      return Response.success(
        {
          spreadsheetId: data.spreadsheetId,
          range:         data.range,
          rows:          values.length,
          columns:       values.length > 0 ? values[0].length : 0,
          values
        },
        "Sheet data retrieved."
      );
    } catch (e) {
      LoggerService.error("Sheets.read()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  write(data = {}) {
    try {
      Validation.required(data.spreadsheetId, "spreadsheetId");
      Validation.required(data.range,         "range");
      Validation.array(data.values,           "values");
      Permissions.requireWorkspaceFile(data.spreadsheetId);

      const ss    = SpreadsheetApp.openById(data.spreadsheetId);
      const range = ss.getRange(data.range);
      range.setValues(data.values);
      SpreadsheetApp.flush();

      LoggerService.info("Sheets.write()", {
        spreadsheetId: data.spreadsheetId,
        range: data.range
      });

      return Response.success(
        { spreadsheetId: data.spreadsheetId, range: data.range, rowsWritten: data.values.length },
        "Data written to sheet."
      );
    } catch (e) {
      LoggerService.error("Sheets.write()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  append(data = {}) {
    try {
      Validation.required(data.spreadsheetId, "spreadsheetId");
      Validation.required(data.sheetName,     "sheetName");
      Validation.array(data.values,           "values");
      Permissions.requireWorkspaceFile(data.spreadsheetId);

      const ss    = SpreadsheetApp.openById(data.spreadsheetId);
      const sheet = ss.getSheetByName(data.sheetName);

      if (!sheet) {
        return Response.error(
          `Sheet tab "${data.sheetName}" not found.`,
          HTTP.NOT_FOUND
        );
      }

      sheet.getRange(
        sheet.getLastRow() + 1, 1,
        data.values.length, data.values[0].length
      ).setValues(data.values);

      SpreadsheetApp.flush();

      LoggerService.info("Sheets.append()", {
        spreadsheetId: data.spreadsheetId,
        sheetName:     data.sheetName,
        rows:          data.values.length
      });

      return Response.success(
        { spreadsheetId: data.spreadsheetId, sheetName: data.sheetName, rowsAppended: data.values.length },
        `${data.values.length} row(s) appended.`
      );
    } catch (e) {
      LoggerService.error("Sheets.append()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  clear(data = {}) {
    try {
      Validation.required(data.spreadsheetId, "spreadsheetId");
      Validation.required(data.range,         "range");
      Permissions.requireWorkspaceFile(data.spreadsheetId);

      const ss    = SpreadsheetApp.openById(data.spreadsheetId);
      const range = ss.getRange(data.range);
      range.clearContent();
      SpreadsheetApp.flush();

      LoggerService.info("Sheets.clear()", {
        spreadsheetId: data.spreadsheetId,
        range: data.range
      });

      return Response.success(
        { spreadsheetId: data.spreadsheetId, range: data.range },
        "Range cleared."
      );
    } catch (e) {
      LoggerService.error("Sheets.clear()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  }

};
