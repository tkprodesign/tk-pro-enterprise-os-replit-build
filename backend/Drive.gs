/**
 * ============================================================
 * TK Pro Enterprise OS
 * Version: 0.4.0
 * File: Drive.gs
 * ============================================================
 */

const Drive = {

  meta: {
    name:    "Drive",
    version: "1.1.0",
    description: "Google Drive Service — browse, search, organise, and manage files and folders.",

    actions: [
      {
        name:        "drive.list",
        description: "Lists folders and files inside a workspace folder.",
        params:      ["folderId (optional)"]
      },
      {
        name:        "drive.search",
        description: "Full-text search for files and folders within the workspace.",
        params:      ["query (required)", "folderId (optional)", "mimeType (optional)"]
      },
      {
        name:        "drive.read",
        description: "Returns metadata for a specific file or folder.",
        params:      ["fileId (required)"]
      },
      {
        name:        "drive.createFolder",
        description: "Creates a new folder within a parent folder.",
        params:      ["name (required)", "parentId (optional)"]
      },
      {
        name:        "drive.rename",
        description: "Renames a file or folder.",
        params:      ["fileId (required)", "name (required)"]
      },
      {
        name:        "drive.move",
        description: "Moves a file or folder to a different parent folder.",
        params:      ["fileId (required)", "destinationId (required)"]
      },
      {
        name:        "drive.delete",
        description: "Moves a file or folder to the trash (non-destructive).",
        params:      ["fileId (required)"]
      }
    ]
  },

  // ─── Dispatcher ──────────────────────────────────────────

  handle(action, data = {}) {
    switch (action) {
      case ACTIONS.DRIVE_LIST:          return this.list(data);
      case ACTIONS.DRIVE_SEARCH:        return this.search(data);
      case ACTIONS.DRIVE_READ:          return this.read(data);
      case ACTIONS.DRIVE_CREATE_FOLDER: return this.createFolder(data);
      case ACTIONS.DRIVE_RENAME:        return this.rename(data);
      case ACTIONS.DRIVE_MOVE:          return this.move(data);
      case ACTIONS.DRIVE_DELETE:        return this.remove(data);
      default:
        return Response.error(`Drive: unknown action "${action}"`, HTTP.BAD_REQUEST);
    }
  },

  // ─── Actions ─────────────────────────────────────────────

  list(data = {}) {
    try {
      const folderId = data.folderId || CONFIG.ROOT_FOLDER_ID;
      Validation.required(folderId, "Folder ID");
      Permissions.requireWorkspaceFolder(folderId);

      const folder  = DriveApp.getFolderById(folderId);
      const folders = [];
      const files   = [];

      const fi = folder.getFolders();
      while (fi.hasNext()) {
        const f = fi.next();
        folders.push(_folderMeta(f));
      }

      const li = folder.getFiles();
      while (li.hasNext()) {
        const f = li.next();
        files.push(_fileMeta(f));
      }

      LoggerService.info("Drive.list()", { folderId, folders: folders.length, files: files.length });

      return Response.success(
        {
          folder:  _folderMeta(folder),
          summary: { folders: folders.length, files: files.length },
          folders,
          files
        },
        "Folder contents retrieved."
      );
    } catch (e) {
      LoggerService.error("Drive.list()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  search(data = {}) {
    try {
      Validation.required(data.query, "query");

      const rootId   = data.folderId || CONFIG.ROOT_FOLDER_ID;
      const mimeType = data.mimeType || null;

      // Scope search to workspace root using "in parents" ancestry
      let q = `fullText contains '${data.query.replace(/'/g, "\\'")}'`;
      if (mimeType) q += ` and mimeType = '${mimeType}'`;
      q += ` and '${rootId}' in ancestors and trashed = false`;

      const results  = [];
      const iterator = DriveApp.searchFiles(q);

      while (iterator.hasNext()) {
        const f = iterator.next();
        results.push(_fileMeta(f));
      }

      LoggerService.info("Drive.search()", { query: data.query, results: results.length });

      return Response.success(
        { query: data.query, total: results.length, results },
        `Search returned ${results.length} result(s).`
      );
    } catch (e) {
      LoggerService.error("Drive.search()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  read(data = {}) {
    try {
      Validation.required(data.fileId, "fileId");
      Permissions.requireWorkspaceFile(data.fileId);

      const file = DriveApp.getFileById(data.fileId);

      LoggerService.info("Drive.read()", { fileId: data.fileId });

      return Response.success(_fileMeta(file), "File metadata retrieved.");
    } catch (e) {
      LoggerService.error("Drive.read()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  createFolder(data = {}) {
    try {
      Validation.required(data.name, "name");

      const parentId = data.parentId || CONFIG.ROOT_FOLDER_ID;
      Permissions.requireWorkspaceFolder(parentId);

      const parent = DriveApp.getFolderById(parentId);
      const folder = parent.createFolder(data.name);

      LoggerService.info("Drive.createFolder()", { name: data.name, parentId });

      return Response.success(
        _folderMeta(folder),
        `Folder "${data.name}" created.`
      );
    } catch (e) {
      LoggerService.error("Drive.createFolder()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  rename(data = {}) {
    try {
      Validation.required(data.fileId, "fileId");
      Validation.required(data.name,   "name");
      Permissions.requireWorkspaceFile(data.fileId);

      const file = DriveApp.getFileById(data.fileId);
      file.setName(data.name);

      LoggerService.info("Drive.rename()", { fileId: data.fileId, name: data.name });

      return Response.success(
        { fileId: data.fileId, name: data.name },
        `Item renamed to "${data.name}".`
      );
    } catch (e) {
      LoggerService.error("Drive.rename()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  move(data = {}) {
    try {
      Validation.required(data.fileId,        "fileId");
      Validation.required(data.destinationId, "destinationId");
      Permissions.requireWorkspaceFile(data.fileId);
      Permissions.requireWorkspaceFolder(data.destinationId);

      const file   = DriveApp.getFileById(data.fileId);
      const dest   = DriveApp.getFolderById(data.destinationId);
      const parent = file.getParents().next();

      file.moveTo(dest);

      LoggerService.info("Drive.move()", { fileId: data.fileId, destinationId: data.destinationId });

      return Response.success(
        { fileId: data.fileId, destinationId: data.destinationId },
        "Item moved successfully."
      );
    } catch (e) {
      LoggerService.error("Drive.move()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  remove(data = {}) {
    try {
      Validation.required(data.fileId, "fileId");
      Permissions.requireWorkspaceFile(data.fileId);

      const file = DriveApp.getFileById(data.fileId);
      file.setTrashed(true);

      LoggerService.info("Drive.delete()", { fileId: data.fileId });

      return Response.success(
        { fileId: data.fileId, trashed: true },
        "Item moved to trash."
      );
    } catch (e) {
      LoggerService.error("Drive.delete()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  }

};

// ─── Private helpers ───────────────────────────────────────

function _fileMeta(f) {
  return {
    id:          f.getId(),
    name:        f.getName(),
    type:        f.getMimeType(),
    size:        f.getSize(),
    url:         f.getUrl(),
    lastUpdated: f.getLastUpdated().toISOString()
  };
}

function _folderMeta(f) {
  return {
    id:   f.getId(),
    name: f.getName(),
    url:  f.getUrl()
  };
}
