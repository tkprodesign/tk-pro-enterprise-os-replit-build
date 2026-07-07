/**
 * ============================================================
 * TK Pro Enterprise OS
 * Version: 0.4.0
 * File: Gmail.gs
 * ============================================================
 */

const Gmail = {

  meta: {
    name:    "Gmail",
    version: "1.0.0",
    description: "Gmail Service — send, read, search, and manage email.",

    actions: [
      {
        name:        "gmail.send",
        description: "Sends an email from the authenticated account.",
        params:      ["to (required)", "subject (required)", "body (required)", "cc (optional)", "bcc (optional)", "isHtml (optional, default false)"]
      },
      {
        name:        "gmail.list",
        description: "Lists recent email threads, optionally filtered by label.",
        params:      ["label (optional)", "maxResults (optional, default 20)"]
      },
      {
        name:        "gmail.read",
        description: "Reads the content of a specific email message.",
        params:      ["messageId (required)"]
      },
      {
        name:        "gmail.search",
        description: "Searches emails using Gmail query syntax (e.g. from:user@domain.com).",
        params:      ["query (required)", "maxResults (optional, default 20)"]
      },
      {
        name:        "gmail.draft",
        description: "Creates a draft email without sending it.",
        params:      ["to (required)", "subject (required)", "body (required)", "isHtml (optional)"]
      },
      {
        name:        "gmail.reply",
        description: "Replies to an email thread.",
        params:      ["threadId (required)", "body (required)", "isHtml (optional)"]
      },
      {
        name:        "gmail.trash",
        description: "Moves an email thread to trash.",
        params:      ["threadId (required)"]
      }
    ]
  },

  // ─── Dispatcher ──────────────────────────────────────────

  handle(action, data = {}) {
    switch (action) {
      case ACTIONS.GMAIL_SEND:   return this.send(data);
      case ACTIONS.GMAIL_LIST:   return this.list(data);
      case ACTIONS.GMAIL_READ:   return this.read(data);
      case ACTIONS.GMAIL_SEARCH: return this.search(data);
      case ACTIONS.GMAIL_DRAFT:  return this.draft(data);
      case ACTIONS.GMAIL_REPLY:  return this.reply(data);
      case ACTIONS.GMAIL_TRASH:  return this.trash(data);
      default:
        return Response.error(`Gmail: unknown action "${action}"`, HTTP.BAD_REQUEST);
    }
  },

  // ─── Actions ─────────────────────────────────────────────

  send(data = {}) {
    try {
      Validation.required(data.to,      "to");
      Validation.required(data.subject, "subject");
      Validation.required(data.body,    "body");
      Validation.email(data.to,         "to");

      const options = {
        cc:       data.cc  || undefined,
        bcc:      data.bcc || undefined,
        htmlBody: data.isHtml ? data.body : undefined,
        noReply:  false
      };

      GmailApp.sendEmail(data.to, data.subject, data.isHtml ? "" : data.body, options);

      LoggerService.info("Gmail.send()", { to: data.to, subject: data.subject });

      return Response.success(
        { to: data.to, subject: data.subject },
        "Email sent."
      );
    } catch (e) {
      LoggerService.error("Gmail.send()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  list(data = {}) {
    try {
      const max     = Math.min(data.maxResults || 20, CONFIG.MAX_PAGE_SIZE);
      const label   = data.label || null;
      let   threads = [];

      if (label) {
        const l = GmailApp.getUserLabelByName(label);
        if (!l) {
          return Response.error(`Label "${label}" not found.`, HTTP.NOT_FOUND);
        }
        threads = l.getThreads(0, max);
      } else {
        threads = GmailApp.getInboxThreads(0, max);
      }

      const result = threads.map(t => _threadMeta(t));

      LoggerService.info("Gmail.list()", { label, count: result.length });

      return Response.success(
        { total: result.length, threads: result },
        `${result.length} thread(s) retrieved.`
      );
    } catch (e) {
      LoggerService.error("Gmail.list()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  read(data = {}) {
    try {
      Validation.required(data.messageId, "messageId");

      const msg = GmailApp.getMessageById(data.messageId);

      LoggerService.info("Gmail.read()", { messageId: data.messageId });

      return Response.success(
        {
          messageId:  msg.getId(),
          threadId:   msg.getThread().getId(),
          from:       msg.getFrom(),
          to:         msg.getTo(),
          subject:    msg.getSubject(),
          date:       msg.getDate().toISOString(),
          body:       msg.getPlainBody(),
          isUnread:   msg.isUnread(),
          isStarred:  msg.isStarred()
        },
        "Message retrieved."
      );
    } catch (e) {
      LoggerService.error("Gmail.read()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  search(data = {}) {
    try {
      Validation.required(data.query, "query");

      const max     = Math.min(data.maxResults || 20, CONFIG.MAX_PAGE_SIZE);
      const threads = GmailApp.search(data.query, 0, max);
      const result  = threads.map(t => _threadMeta(t));

      LoggerService.info("Gmail.search()", { query: data.query, count: result.length });

      return Response.success(
        { query: data.query, total: result.length, threads: result },
        `Search returned ${result.length} thread(s).`
      );
    } catch (e) {
      LoggerService.error("Gmail.search()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  draft(data = {}) {
    try {
      Validation.required(data.to,      "to");
      Validation.required(data.subject, "subject");
      Validation.required(data.body,    "body");
      Validation.email(data.to,         "to");

      const options = {
        htmlBody: data.isHtml ? data.body : undefined
      };

      const draft = GmailApp.createDraft(
        data.to,
        data.subject,
        data.isHtml ? "" : data.body,
        options
      );

      LoggerService.info("Gmail.draft()", { to: data.to, subject: data.subject });

      return Response.success(
        { draftId: draft.getId(), to: data.to, subject: data.subject },
        "Draft created."
      );
    } catch (e) {
      LoggerService.error("Gmail.draft()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  reply(data = {}) {
    try {
      Validation.required(data.threadId, "threadId");
      Validation.required(data.body,     "body");

      const thread   = GmailApp.getThreadById(data.threadId);
      const messages = thread.getMessages();
      const last     = messages[messages.length - 1];

      const options = {
        htmlBody: data.isHtml ? data.body : undefined
      };

      last.reply(data.isHtml ? "" : data.body, options);

      LoggerService.info("Gmail.reply()", { threadId: data.threadId });

      return Response.success(
        { threadId: data.threadId },
        "Reply sent."
      );
    } catch (e) {
      LoggerService.error("Gmail.reply()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  trash(data = {}) {
    try {
      Validation.required(data.threadId, "threadId");

      const thread = GmailApp.getThreadById(data.threadId);
      thread.moveToTrash();

      LoggerService.info("Gmail.trash()", { threadId: data.threadId });

      return Response.success(
        { threadId: data.threadId, trashed: true },
        "Thread moved to trash."
      );
    } catch (e) {
      LoggerService.error("Gmail.trash()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  }

};

// ─── Private helpers ───────────────────────────────────────

function _threadMeta(thread) {
  const last = thread.getMessages().pop();
  return {
    threadId:    thread.getId(),
    subject:     thread.getFirstMessageSubject(),
    from:        last ? last.getFrom() : null,
    date:        last ? last.getDate().toISOString() : null,
    messageCount:thread.getMessageCount(),
    isUnread:    thread.isUnread(),
    isImportant: thread.isImportant(),
    labels:      thread.getLabels().map(l => l.getName())
  };
}
