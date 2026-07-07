/**
 * ============================================================
 * TK Pro Enterprise OS
 * Version: 0.4.0
 * File: Forms.gs
 * ============================================================
 */

const Forms = {

  meta: {
    name:    "Forms",
    version: "1.0.0",
    description: "Google Forms Service — read form metadata and retrieve responses.",

    actions: [
      {
        name:        "forms.list",
        description: "Lists Google Forms inside a specified folder.",
        params:      ["folderId (optional)"]
      },
      {
        name:        "forms.read",
        description: "Returns metadata and question structure for a form.",
        params:      ["formId (required)"]
      },
      {
        name:        "forms.responses",
        description: "Retrieves all form responses as a structured array.",
        params:      ["formId (required)", "maxResults (optional, default 100)"]
      }
    ]
  },

  // ─── Dispatcher ──────────────────────────────────────────

  handle(action, data = {}) {
    switch (action) {
      case ACTIONS.FORMS_LIST:      return this.list(data);
      case ACTIONS.FORMS_READ:      return this.read(data);
      case ACTIONS.FORMS_RESPONSES: return this.responses(data);
      default:
        return Response.error(`Forms: unknown action "${action}"`, HTTP.BAD_REQUEST);
    }
  },

  // ─── Actions ─────────────────────────────────────────────

  list(data = {}) {
    try {
      const folderId = data.folderId || CONFIG.ROOT_FOLDER_ID;
      Permissions.requireWorkspaceFolder(folderId);

      const folder = DriveApp.getFolderById(folderId);
      const forms  = [];
      const iter   = folder.getFilesByType(MIME.FORM);

      while (iter.hasNext()) {
        const f = iter.next();
        forms.push({
          id:          f.getId(),
          name:        f.getName(),
          url:         f.getUrl(),
          lastUpdated: f.getLastUpdated().toISOString()
        });
      }

      LoggerService.info("Forms.list()", { folderId, count: forms.length });

      return Response.success(
        { folderId, total: forms.length, forms },
        `${forms.length} form(s) found.`
      );
    } catch (e) {
      LoggerService.error("Forms.list()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  read(data = {}) {
    try {
      Validation.required(data.formId, "formId");
      Permissions.requireWorkspaceFile(data.formId);

      const form      = FormApp.openById(data.formId);
      const items     = form.getItems().map(item => ({
        id:       item.getId(),
        title:    item.getTitle(),
        type:     item.getType().toString(),
        required: _isRequired(item),
        helpText: item.getHelpText()
      }));

      LoggerService.info("Forms.read()", { formId: data.formId });

      return Response.success(
        {
          formId:        form.getId(),
          title:         form.getTitle(),
          description:   form.getDescription(),
          publishedUrl:  form.getPublishedUrl(),
          editUrl:       form.getEditUrl(),
          responseCount: form.getResponses().length,
          items
        },
        "Form metadata retrieved."
      );
    } catch (e) {
      LoggerService.error("Forms.read()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  responses(data = {}) {
    try {
      Validation.required(data.formId, "formId");
      Permissions.requireWorkspaceFile(data.formId);

      const max  = Math.min(data.maxResults || 100, 500);
      const form = FormApp.openById(data.formId);
      const raw  = form.getResponses();

      const responses = raw.slice(0, max).map(r => {
        const answers = {};
        r.getItemResponses().forEach(ir => {
          answers[ir.getItem().getTitle()] = ir.getResponse();
        });
        return {
          responseId: r.getId(),
          timestamp:  r.getTimestamp().toISOString(),
          answers
        };
      });

      LoggerService.info("Forms.responses()", {
        formId: data.formId,
        total:  raw.length,
        returned: responses.length
      });

      return Response.success(
        {
          formId:    data.formId,
          title:     form.getTitle(),
          total:     raw.length,
          returned:  responses.length,
          responses
        },
        `${responses.length} response(s) retrieved.`
      );
    } catch (e) {
      LoggerService.error("Forms.responses()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  }

};

// ─── Private helpers ───────────────────────────────────────

function _isRequired(item) {
  try {
    return item.asCheckboxItem && item.asCheckboxItem().isRequired
      ? item.asCheckboxItem().isRequired()
      : false;
  } catch (_) {
    return false;
  }
}
