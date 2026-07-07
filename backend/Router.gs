/**
 * ============================================================
 * TK Pro Enterprise OS
 * Version: 0.4.0
 * File: Router.gs
 * ============================================================
 *
 * Registry-based router. Services are discovered dynamically
 * from the ServiceRegistry — no hardcoded action lists here.
 *
 * Dispatch flow:
 *   request.action  →  ServiceRegistry.resolve(action)
 *                   →  service.handle(action, data)
 *
 * Built-in actions (ping, system.describe) are handled
 * before registry lookup so the OS can answer even when
 * services are unavailable.
 */

const Router = {

  /**
   * Route an incoming request to the appropriate service handler.
   *
   * @param {Object} request   - Normalised request object.
   * @param {string} request.action
   * @param {Object} [request.data]
   * @returns {GoogleAppsScript.Content.TextOutput}
   */
  route(request = {}) {

    Auth.validate(request);

    const action = (request.action || "").trim();
    const data   = request.data || {};
    const requestId = request._requestId || "";

    LoggerService.info("Router.route()", { action, requestId });

    // ── Built-in actions ─────────────────────────────────────

    if (action === ACTIONS.PING) {
      return Response.success(
        { project: CONFIG.PROJECT_NAME, version: CONFIG.VERSION },
        "TK Pro Enterprise OS is online."
      );
    }

    // ── Registry dispatch ─────────────────────────────────────

    const service = ServiceRegistry.resolve(action);

    if (!service) {
      LoggerService.warning("Router: unknown action", { action });
      return Response.error(
        `Unknown action: "${action}". Call system.describe to list available actions.`,
        HTTP.BAD_REQUEST
      );
    }

    const policyResponse = ActionPolicy.enforce(action, data);
    if (policyResponse) {
      return policyResponse;
    }

    if (typeof service.handle !== "function") {
      LoggerService.error("Router: service missing handle()", {
        action,
        service: service.meta && service.meta.name
      });
      return Response.error(
        `Service does not implement handle(). Action: ${action}`,
        HTTP.INTERNAL_SERVER_ERROR
      );
    }

    return service.handle(action, data);
  }

};
