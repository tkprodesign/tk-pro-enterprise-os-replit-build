/**
 * ============================================================
 * TK Pro Enterprise OS
 * Version: 0.4.0
 * File: ServiceRegistry.gs
 * ============================================================
 *
 * Manages service lifecycle and action-to-service resolution.
 *
 * Every registered service must expose:
 *   service.meta.name     — unique service identifier
 *   service.meta.actions  — array of { name, description } objects
 *   service.handle(action, data) — dispatcher
 */

const ServiceRegistry = {

  _services:     {},   // name  → service
  _actionIndex:  {},   // action → service
  initialized:   false,

  // ─── Initialisation ────────────────────────────────────────

  initialize() {
    if (this.initialized) return;

    this._register(System);
    this._register(Drive);
    this._register(Docs);
    this._register(Sheets);
    this._register(Gmail);
    this._register(Calendar);
    this._register(Forms);

    this.initialized = true;

    LoggerService.info("ServiceRegistry: initialised", {
      services: this.list(),
      actions:  Object.keys(this._actionIndex).length
    });
  },

  // ─── Registration ──────────────────────────────────────────

  _register(service) {
    if (!service || !service.meta || !service.meta.name) {
      throw new Error("ServiceRegistry: cannot register service without meta.name.");
    }

    const name = service.meta.name;
    this._services[name] = service;

    // Index every action this service declares
    const actions = service.meta.actions || [];
    actions.forEach(a => {
      if (a && a.name) {
        this._actionIndex[a.name] = service;
      }
    });

    LoggerService.info(`ServiceRegistry: registered "${name}"`, {
      actions: actions.map(a => a.name)
    });
  },

  // ─── Lookup ────────────────────────────────────────────────

  /**
   * Returns the service that owns the given action, or null.
   */
  resolve(action) {
    this.initialize();
    return this._actionIndex[action] || null;
  },

  /**
   * Returns a service by name, or null.
   */
  get(name) {
    this.initialize();
    return this._services[name] || null;
  },

  /**
   * Returns all registered service names.
   */
  list() {
    this.initialize();
    return Object.keys(this._services);
  },

  /**
   * Returns all service manifests (meta objects).
   */
  describe() {
    this.initialize();
    return Object.values(this._services).map(s => s.meta);
  },

  /**
   * Returns all registered actions across all services.
   */
  actions() {
    this.initialize();
    return Object.keys(this._actionIndex);
  }

};
