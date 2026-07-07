/**
 * ============================================================
 * TK Pro Enterprise OS
 * Version: 0.4.1
 * File: Systems.gs
 * ============================================================
 */

const System = {

  meta: {
    name:    "System",
    version: "1.0.1",
    description: "Core Operating System Service — provides introspection and health.",

    actions: [
      {
        name:        "ping",
        description: "Verify the OS is online (built-in, no auth required)."
      },
      {
        name:        "system.describe",
        description: "Returns OS version, all registered services, and all available actions."
      },
      {
        name:        "system.health",
        description: "Returns a lightweight health-check confirming the OS is responding."
      }
    ]
  },

  // ─── Dispatcher ──────────────────────────────────────────

  handle(action, data = {}) {
    switch (action) {
      case ACTIONS.PING:            return this.ping();
      case ACTIONS.SYSTEM_DESCRIBE: return this.describe();
      case ACTIONS.SYSTEM_HEALTH:   return this.health();
      default:
        return Response.error(`System: unknown action "${action}"`, HTTP.BAD_REQUEST);
    }
  },

  // ─── Actions ─────────────────────────────────────────────

  ping() {
    return Response.success(
      { project: CONFIG.PROJECT_NAME, version: CONFIG.VERSION },
      "TK Pro Enterprise OS is online."
    );
  },

  describe() {
    return Response.success(
      {
        project:  CONFIG.PROJECT_NAME,
        version:  CONFIG.VERSION,
        api:      CONFIG.API_VERSION,
        services: ServiceRegistry.describe(),
        actions:  ServiceRegistry.actions(),
        policies: ActionPolicy.describe()
      },
      "System description retrieved."
    );
  },

  health() {
    return Response.success(
      {
        status:    "ok",
        project:   CONFIG.PROJECT_NAME,
        version:   CONFIG.VERSION,
        timestamp: Helpers.now()
      },
      "TK Pro Enterprise OS is healthy."
    );
  }

};
