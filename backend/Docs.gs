/**
 * ============================================================
 * TK Pro Enterprise OS
 * Version: 0.4.0
 * File: Docs.gs
 * ============================================================
 */

const Docs = {

  meta: {
    name:    "Docs",
    version: "1.0.0",
    description: "Google Docs Service — create, read, and edit Google Documents.",

    actions: [
      {
        name:        "docs.create",
        description: "Creates a new Google Document, optionally inside a specified folder.",
        params:      ["title (required)", "body (optional)", "folderId (optional)"]
      },
      {
        name:        "docs.read",
        description: "Reads the full plain-text content and metadata of a Google Document.",
        params:      ["documentId (required)"]
      },
      {
        name:        "docs.append",
        description: "Appends text to the end of a Google Document.",
        params:      ["documentId (required)", "text (required)"]
      },
      {
        name:        "docs.replace",
        description: "Replaces all occurrences of a search string with a replacement string.",
        params:      ["documentId (required)", "find (required)", "replace (required)"]
      },
      {
        name:        "docs.list",
        description: "Lists Google Documents inside a specified folder.",
        params:      ["folderId (optional)"]
      }
    ]
  },

  // ─── Dispatcher ──────────────────────────────────────────

  handle(action, data = {}) {
    switch (action) {
      case ACTIONS.DOCS_CREATE:  return this.create(data);
      case ACTIONS.DOCS_READ:    return this.read(data);
      case ACTIONS.DOCS_APPEND:  return this.append(data);
      case ACTIONS.DOCS_REPLACE: return this.replace(data);
      case ACTIONS.DOCS_LIST:    return this.list(data);
      default:
        return Response.error(`Docs: unknown action "${action}"`, HTTP.BAD_REQUEST);
    }
  },

  // ─── Actions ─────────────────────────────────────────────

  create(data = {}) {
    try {
      Validation.required(data.title, "title");

      const doc  = DocumentApp.create(data.title);
      const body = doc.getBody();

      if (data.body) {
        body.setText(data.body);
      }

      doc.saveAndClose();

      // Move to target folder
      const folderId = data.folderId || CONFIG.ROOT_FOLDER_ID;
      if (folderId) {
        Permissions.requireWorkspaceFolder(folderId);
        const file   = DriveApp.getFileById(doc.getId());
        const folder = DriveApp.getFolderById(folderId);
        file.moveTo(folder);
      }

      LoggerService.info("Docs.create()", { title: data.title, folderId });

      return Response.success(
        {
          documentId: doc.getId(),
          title:      data.title,
          url:        doc.getUrl()
        },
        `Document "${data.title}" created.`
      );
    } catch (e) {
      LoggerService.error("Docs.create()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  read(data = {}) {
    try {
      Validation.required(data.documentId, "documentId");
      Permissions.requireWorkspaceFile(data.documentId);

      const doc  = DocumentApp.openById(data.documentId);
      const body = doc.getBody();

      const paragraphs = body.getParagraphs().map(p => p.getText());
      const text       = paragraphs.join("\n");

      LoggerService.info("Docs.read()", { documentId: data.documentId });

      return Response.success(
        {
          documentId: doc.getId(),
          title:      doc.getName(),
          url:        doc.getUrl(),
          wordCount:  text.split(/\s+/).filter(Boolean).length,
          charCount:  text.length,
          content:    text
        },
        "Document content retrieved."
      );
    } catch (e) {
      LoggerService.error("Docs.read()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  append(data = {}) {
    try {
      Validation.required(data.documentId, "documentId");
      Validation.required(data.text,       "text");
      Permissions.requireWorkspaceFile(data.documentId);

      const doc  = DocumentApp.openById(data.documentId);
      const body = doc.getBody();

      body.appendParagraph(data.text);
      doc.saveAndClose();

      LoggerService.info("Docs.append()", { documentId: data.documentId, chars: data.text.length });

      return Response.success(
        { documentId: data.documentId, appended: data.text.length },
        "Text appended to document."
      );
    } catch (e) {
      LoggerService.error("Docs.append()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  replace(data = {}) {
    try {
      Validation.required(data.documentId, "documentId");
      Validation.required(data.find,       "find");
      Validation.required(data.replace,    "replace");
      Permissions.requireWorkspaceFile(data.documentId);

      const doc  = DocumentApp.openById(data.documentId);
      const body = doc.getBody();

      const replacements = body.replaceText(data.find, data.replace);
      doc.saveAndClose();

      LoggerService.info("Docs.replace()", {
        documentId: data.documentId,
        find:       data.find,
        replace:    data.replace
      });

      return Response.success(
        { documentId: data.documentId, find: data.find, replace: data.replace },
        "Text replacement applied."
      );
    } catch (e) {
      LoggerService.error("Docs.replace()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  list(data = {}) {
    try {
      const folderId = data.folderId || CONFIG.ROOT_FOLDER_ID;
      Permissions.requireWorkspaceFolder(folderId);

      const folder = DriveApp.getFolderById(folderId);
      const docs   = [];

      const iter = folder.getFilesByType(MIME.DOCUMENT);
      while (iter.hasNext()) {
        const f = iter.next();
        docs.push({
          id:          f.getId(),
          name:        f.getName(),
          url:         f.getUrl(),
          lastUpdated: f.getLastUpdated().toISOString()
        });
      }

      LoggerService.info("Docs.list()", { folderId, count: docs.length });

      return Response.success(
        { folderId, total: docs.length, documents: docs },
        `${docs.length} document(s) found.`
      );
    } catch (e) {
      LoggerService.error("Docs.list()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  }

};
