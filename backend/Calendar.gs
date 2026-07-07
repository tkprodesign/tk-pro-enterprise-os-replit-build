/**
 * ============================================================
 * TK Pro Enterprise OS
 * Version: 0.4.0
 * File: Calendar.gs
 * ============================================================
 */

const Calendar = {

  meta: {
    name:    "Calendar",
    version: "1.0.0",
    description: "Google Calendar Service — list, create, update, and delete calendar events.",

    actions: [
      {
        name:        "calendar.list",
        description: "Lists upcoming calendar events within a date range.",
        params:      ["startDate (optional, ISO 8601)", "endDate (optional, ISO 8601)", "maxResults (optional, default 20)", "calendarId (optional)"]
      },
      {
        name:        "calendar.create",
        description: "Creates a new calendar event.",
        params:      ["title (required)", "startTime (required, ISO 8601)", "endTime (required, ISO 8601)", "description (optional)", "location (optional)", "guests (optional, array of emails)", "calendarId (optional)"]
      },
      {
        name:        "calendar.read",
        description: "Reads a specific calendar event by ID.",
        params:      ["eventId (required)", "calendarId (optional)"]
      },
      {
        name:        "calendar.update",
        description: "Updates an existing calendar event.",
        params:      ["eventId (required)", "title (optional)", "startTime (optional)", "endTime (optional)", "description (optional)", "location (optional)", "calendarId (optional)"]
      },
      {
        name:        "calendar.delete",
        description: "Deletes a calendar event permanently.",
        params:      ["eventId (required)", "calendarId (optional)"]
      }
    ]
  },

  // ─── Dispatcher ──────────────────────────────────────────

  handle(action, data = {}) {
    switch (action) {
      case ACTIONS.CALENDAR_LIST:   return this.list(data);
      case ACTIONS.CALENDAR_CREATE: return this.create(data);
      case ACTIONS.CALENDAR_READ:   return this.read(data);
      case ACTIONS.CALENDAR_UPDATE: return this.update(data);
      case ACTIONS.CALENDAR_DELETE: return this.remove(data);
      default:
        return Response.error(`Calendar: unknown action "${action}"`, HTTP.BAD_REQUEST);
    }
  },

  // ─── Actions ─────────────────────────────────────────────

  list(data = {}) {
    try {
      const calId  = data.calendarId || CONFIG.DEFAULT_CALENDAR_ID;
      const cal    = _getCalendar(calId);
      const now    = new Date();
      const start  = data.startDate ? new Date(data.startDate) : now;
      const end    = data.endDate   ? new Date(data.endDate)   : new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      const max    = Math.min(data.maxResults || 20, CONFIG.MAX_PAGE_SIZE);

      const events = cal.getEvents(start, end).slice(0, max).map(e => _eventMeta(e));

      LoggerService.info("Calendar.list()", { calId, count: events.length });

      return Response.success(
        { calendarId: calId, total: events.length, events },
        `${events.length} event(s) retrieved.`
      );
    } catch (e) {
      LoggerService.error("Calendar.list()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  create(data = {}) {
    try {
      Validation.required(data.title,     "title");
      Validation.required(data.startTime, "startTime");
      Validation.required(data.endTime,   "endTime");

      const calId = data.calendarId || CONFIG.DEFAULT_CALENDAR_ID;
      const cal   = _getCalendar(calId);

      const start = new Date(data.startTime);
      const end   = new Date(data.endTime);

      const options = {
        description: data.description || "",
        location:    data.location    || "",
        guests:      Array.isArray(data.guests) ? data.guests.join(",") : (data.guests || ""),
        sendInvites: true
      };

      const event = cal.createEvent(data.title, start, end, options);

      LoggerService.info("Calendar.create()", {
        title: data.title,
        start: data.startTime,
        end:   data.endTime
      });

      return Response.success(
        _eventMeta(event),
        `Event "${data.title}" created.`
      );
    } catch (e) {
      LoggerService.error("Calendar.create()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  read(data = {}) {
    try {
      Validation.required(data.eventId, "eventId");

      const calId  = data.calendarId || CONFIG.DEFAULT_CALENDAR_ID;
      const cal    = _getCalendar(calId);
      const event  = cal.getEventById(data.eventId);

      if (!event) {
        return Response.error(`Event "${data.eventId}" not found.`, HTTP.NOT_FOUND);
      }

      LoggerService.info("Calendar.read()", { eventId: data.eventId });

      return Response.success(_eventMeta(event), "Event retrieved.");
    } catch (e) {
      LoggerService.error("Calendar.read()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  update(data = {}) {
    try {
      Validation.required(data.eventId, "eventId");

      const calId = data.calendarId || CONFIG.DEFAULT_CALENDAR_ID;
      const cal   = _getCalendar(calId);
      const event = cal.getEventById(data.eventId);

      if (!event) {
        return Response.error(`Event "${data.eventId}" not found.`, HTTP.NOT_FOUND);
      }

      if (data.title)       event.setTitle(data.title);
      if (data.description) event.setDescription(data.description);
      if (data.location)    event.setLocation(data.location);

      if (data.startTime && data.endTime) {
        event.setTime(new Date(data.startTime), new Date(data.endTime));
      } else if (data.startTime) {
        event.setTime(new Date(data.startTime), event.getEndTime());
      } else if (data.endTime) {
        event.setTime(event.getStartTime(), new Date(data.endTime));
      }

      LoggerService.info("Calendar.update()", { eventId: data.eventId });

      return Response.success(
        _eventMeta(event),
        "Event updated."
      );
    } catch (e) {
      LoggerService.error("Calendar.update()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  },

  remove(data = {}) {
    try {
      Validation.required(data.eventId, "eventId");

      const calId = data.calendarId || CONFIG.DEFAULT_CALENDAR_ID;
      const cal   = _getCalendar(calId);
      const event = cal.getEventById(data.eventId);

      if (!event) {
        return Response.error(`Event "${data.eventId}" not found.`, HTTP.NOT_FOUND);
      }

      event.deleteEvent();

      LoggerService.info("Calendar.delete()", { eventId: data.eventId });

      return Response.success(
        { eventId: data.eventId, deleted: true },
        "Event deleted."
      );
    } catch (e) {
      LoggerService.error("Calendar.delete()", e);
      return Response.error(e.message, HTTP.INTERNAL_SERVER_ERROR);
    }
  }

};

// ─── Private helpers ───────────────────────────────────────

function _getCalendar(calendarId) {
  if (calendarId === "primary") {
    return CalendarApp.getDefaultCalendar();
  }
  const cal = CalendarApp.getCalendarById(calendarId);
  if (!cal) throw new Error(`Calendar "${calendarId}" not found.`);
  return cal;
}

function _eventMeta(e) {
  return {
    eventId:     e.getId(),
    title:       e.getTitle(),
    description: e.getDescription(),
    location:    e.getLocation(),
    startTime:   e.getStartTime().toISOString(),
    endTime:     e.getEndTime().toISOString(),
    isAllDay:    e.isAllDayEvent(),
    status:      e.getMyStatus() ? e.getMyStatus().toString() : null,
    guests:      e.getGuestList().map(g => ({ email: g.getEmail(), status: g.getGuestStatus().toString() })),
    url:         `https://calendar.google.com/calendar/r/eventedit/${encodeURIComponent(e.getId())}`
  };
}
