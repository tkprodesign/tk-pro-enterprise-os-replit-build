/**
 * ============================================================
 * TK Pro Enterprise OS
 * Version: 0.4.2
 * File: ActionPolicy.gs
 * ============================================================
 *
 * Central safety policy for GPT-exposed actions.
 *
 * The Router calls ActionPolicy.enforce(action, data) after the
 * action is resolved and before service business logic runs.
 * Sensitive/destructive actions require an explicit confirmation
 * flag in the action data:
 *
 *   { "confirm": true }
 *
 * This keeps GPT from executing high-impact operations by accident
 * while preserving service-level business logic independence from
 * HTTP and GPT transport details.
 */

const ActionPolicy = {

  _policies: Object.freeze({
    [ACTIONS.GMAIL_SEND]:      { risk: "external-send", requiresConfirmation: true },
    [ACTIONS.GMAIL_REPLY]:     { risk: "external-send", requiresConfirmation: true },
    [ACTIONS.GMAIL_TRASH]:     { risk: "destructive",   requiresConfirmation: true },
    [ACTIONS.DRIVE_MOVE]:      { risk: "destructive",   requiresConfirmation: true },
    [ACTIONS.DRIVE_DELETE]:    { risk: "destructive",   requiresConfirmation: true },
    [ACTIONS.CALENDAR_DELETE]: { risk: "destructive",   requiresConfirmation: true },
    [ACTIONS.DOCS_REPLACE]:    { risk: "write",         requiresConfirmation: true },
    [ACTIONS.SHEETS_WRITE]:    { risk: "write",         requiresConfirmation: true },
    [ACTIONS.SHEETS_CLEAR]:    { risk: "destructive",   requiresConfirmation: true }
  }),

  get(action) {
    return this._policies[action] || {
      risk: "standard",
      requiresConfirmation: false
    };
  },

  enforce(action, data = {}) {
    const policy = this.get(action);

    if (policy.requiresConfirmation && data.confirm !== true) {
      LoggerService.warning("ActionPolicy: confirmation required", { action, risk: policy.risk });
      return Response.error(
        `Action "${action}" requires explicit confirmation. Re-submit with data.confirm=true after user approval.`,
        HTTP.CONFLICT,
        { action, risk: policy.risk, requiresConfirmation: true }
      );
    }

    return null;
  },

  describe() {
    return Object.keys(this._policies).map(action => ({
      action,
      risk: this._policies[action].risk,
      requiresConfirmation: this._policies[action].requiresConfirmation
    }));
  }

};
