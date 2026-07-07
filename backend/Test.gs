/**
 * ============================================================
 * TK Pro Enterprise OS
 * Version: 0.4.0
 * File: Test.gs
 * ============================================================
 *
 * Manual test runner for Google Apps Script.
 * Run individual functions from the Apps Script IDE editor
 * or trigger all tests with runAllTests().
 *
 * Tests log PASS/FAIL to the Apps Script execution log.
 */

// ─── Test Framework ──────────────────────────────────────────

const TestRunner = {

  _results: [],

  assert(condition, label) {
    const passed = Boolean(condition);
    this._results.push({ label, passed });
    Logger.log(`[${passed ? "PASS" : "FAIL"}] ${label}`);
    return passed;
  },

  assertEqual(actual, expected, label) {
    const passed = JSON.stringify(actual) === JSON.stringify(expected);
    this._results.push({ label, passed });
    if (!passed) {
      Logger.log(`[FAIL] ${label}`);
      Logger.log(`       expected: ${JSON.stringify(expected)}`);
      Logger.log(`       actual:   ${JSON.stringify(actual)}`);
    } else {
      Logger.log(`[PASS] ${label}`);
    }
    return passed;
  },

  summary() {
    const total  = this._results.length;
    const passed = this._results.filter(r => r.passed).length;
    const failed = total - passed;
    Logger.log(`\n==============================`);
    Logger.log(`Results: ${passed}/${total} passed, ${failed} failed.`);
    Logger.log(`==============================\n`);
    this._results = [];
  }

};

// ─── Helpers Tests ───────────────────────────────────────────

function testHelpers() {
  Logger.log("\n── Helpers ──────────────────────────────");

  TestRunner.assert(typeof Helpers.now() === "string",           "now() returns a string");
  TestRunner.assert(Helpers.now().includes("T"),                 "now() returns ISO format");
  TestRunner.assert(Helpers.isEmpty(null),                       "isEmpty(null) → true");
  TestRunner.assert(Helpers.isEmpty(""),                         "isEmpty('') → true");
  TestRunner.assert(Helpers.isEmpty([]),                         "isEmpty([]) → true");
  TestRunner.assert(Helpers.isEmpty({}),                         "isEmpty({}) → true");
  TestRunner.assert(!Helpers.isEmpty("hello"),                   "isEmpty('hello') → false");
  TestRunner.assert(Helpers.parseJson('{"a":1}').a === 1,        "parseJson() valid JSON");
  TestRunner.assert(Helpers.parseJson("bad") === null,           "parseJson() invalid → null");
  TestRunner.assertEqual(Helpers.clamp(5, 0, 10),  5,           "clamp(5,0,10) → 5");
  TestRunner.assertEqual(Helpers.clamp(-1, 0, 10), 0,           "clamp(-1,0,10) → 0");
  TestRunner.assertEqual(Helpers.clamp(11, 0, 10), 10,          "clamp(11,0,10) → 10");
  TestRunner.assert(Helpers.truncate("hello world", 5) === "hell…", "truncate() at 5 chars");
  TestRunner.assert(Helpers.truncate("hi", 100) === "hi",        "truncate() no-op when short");

  TestRunner.summary();
}

// ─── Validation Tests ────────────────────────────────────────

function testValidation() {
  Logger.log("\n── Validation ───────────────────────────");

  // required
  TestRunner.assert(_throws(() => Validation.required(null, "x")),  "required(null) throws");
  TestRunner.assert(_throws(() => Validation.required("",   "x")),  "required('') throws");
  TestRunner.assert(!_throws(() => Validation.required("ok", "x")), "required('ok') passes");

  // email
  TestRunner.assert(!_throws(() => Validation.email("a@b.com", "e")), "email valid → passes");
  TestRunner.assert(_throws(() => Validation.email("notanemail", "e")), "email invalid → throws");

  // array
  TestRunner.assert(!_throws(() => Validation.array([1,2], "a")), "array([]) passes");
  TestRunner.assert(_throws(() => Validation.array("x", "a")),   "array(string) throws");

  // oneOf
  TestRunner.assert(!_throws(() => Validation.oneOf("a", ["a","b"], "x")), "oneOf valid");
  TestRunner.assert(_throws(() => Validation.oneOf("c", ["a","b"], "x")),  "oneOf invalid");

  TestRunner.summary();
}

// ─── Constants Tests ─────────────────────────────────────────

function testConstants() {
  Logger.log("\n── Constants ────────────────────────────");

  TestRunner.assert(HTTP.OK          === 200, "HTTP.OK = 200");
  TestRunner.assert(HTTP.BAD_REQUEST === 400, "HTTP.BAD_REQUEST = 400");
  TestRunner.assert(HTTP.NOT_FOUND   === 404, "HTTP.NOT_FOUND = 404");
  TestRunner.assert(STATUS.SUCCESS   === "success", "STATUS.SUCCESS");
  TestRunner.assert(STATUS.ERROR     === "error",   "STATUS.ERROR");
  TestRunner.assert(ACTIONS.PING     === "ping",    "ACTIONS.PING");

  TestRunner.summary();
}

// ─── Service Registry Tests ──────────────────────────────────

function testRegistry() {
  Logger.log("\n── ServiceRegistry ──────────────────────");

  ServiceRegistry.initialized = false; // force re-init
  ServiceRegistry.initialize();

  const services = ServiceRegistry.list();
  TestRunner.assert(services.includes("System"),   "System registered");
  TestRunner.assert(services.includes("Drive"),    "Drive registered");
  TestRunner.assert(services.includes("Docs"),     "Docs registered");
  TestRunner.assert(services.includes("Sheets"),   "Sheets registered");
  TestRunner.assert(services.includes("Gmail"),    "Gmail registered");
  TestRunner.assert(services.includes("Calendar"), "Calendar registered");
  TestRunner.assert(services.includes("Forms"),    "Forms registered");

  // Action index
  TestRunner.assert(ServiceRegistry.resolve("system.describe") === System, "system.describe → System");
  TestRunner.assert(ServiceRegistry.resolve("drive.list")      === Drive,  "drive.list → Drive");
  TestRunner.assert(ServiceRegistry.resolve("docs.create")     === Docs,   "docs.create → Docs");
  TestRunner.assert(ServiceRegistry.resolve("sheets.read")     === Sheets, "sheets.read → Sheets");
  TestRunner.assert(ServiceRegistry.resolve("gmail.send")      === Gmail,  "gmail.send → Gmail");
  TestRunner.assert(ServiceRegistry.resolve("calendar.list")   === Calendar, "calendar.list → Calendar");
  TestRunner.assert(ServiceRegistry.resolve("forms.responses") === Forms,  "forms.responses → Forms");
  TestRunner.assert(ServiceRegistry.resolve("nonexistent")     === null,   "unknown action → null");

  // Describe
  const descriptions = ServiceRegistry.describe();
  TestRunner.assert(descriptions.length === 7, "describe() returns 7 service manifests");

  TestRunner.summary();
}

// ─── System Service Tests ─────────────────────────────────────

function testSystem() {
  Logger.log("\n── System Service ───────────────────────");

  const descResult = System.describe();
  const desc = Helpers.parseJson(descResult.getContent());

  TestRunner.assert(desc.status === "success",              "system.describe returns success");
  TestRunner.assert(typeof desc.data.version === "string",  "system.describe has version");
  TestRunner.assert(Array.isArray(desc.data.services),      "system.describe has services array");
  TestRunner.assert(Array.isArray(desc.data.actions),       "system.describe has actions array");
  TestRunner.assert(desc.data.actions.includes("ping"),     "actions include ping");
  TestRunner.assert(desc.data.actions.includes("docs.create"), "actions include docs.create");

  const healthResult = System.health();
  const health = Helpers.parseJson(healthResult.getContent());
  TestRunner.assert(health.status === "success",            "system.health returns success");
  TestRunner.assert(health.data.status === "ok",            "system.health data.status = ok");

  TestRunner.summary();
}

// ─── Router Tests ────────────────────────────────────────────

function testRouter() {
  Logger.log("\n── Router ───────────────────────────────");

  const secret = _ensureTestSecret();

  const ping = Helpers.parseJson(Router.route({ action: "ping", _secret: secret }).getContent());
  TestRunner.assert(ping.status === "success",               "ping → success");
  TestRunner.assert(ping.data.project === CONFIG.PROJECT_NAME, "ping → correct project");

  const unknown = Helpers.parseJson(Router.route({ action: "does.not.exist", _secret: secret }).getContent());
  TestRunner.assert(unknown.status === "error",              "unknown action → error");
  TestRunner.assert(unknown.code   === HTTP.BAD_REQUEST,     "unknown action → 400");

  const describe = Helpers.parseJson(Router.route({ action: "system.describe", _secret: secret }).getContent());
  TestRunner.assert(describe.status === "success",           "system.describe via router → success");

  TestRunner.summary();
}

// ─── Run All ─────────────────────────────────────────────────

function runAllTests() {
  Logger.log("============================================================");
  Logger.log("  TK Pro Enterprise OS — Test Suite");
  Logger.log(`  ${new Date().toISOString()}`);
  Logger.log("============================================================");

  testHelpers();
  testValidation();
  testConstants();
  testRegistry();
  testSystem();
  testRouter();

  Logger.log("All tests complete.");
}

// ─── Private utility ─────────────────────────────────────────

function _throws(fn) {
  try {
    fn();
    return false;
  } catch (_) {
    return true;
  }
}


function _ensureTestSecret() {
  const props = PropertiesService.getScriptProperties();
  const existing = props.getProperty("INTERNAL_SECRET");
  if (existing) return existing;

  const secret = "test-internal-secret";
  props.setProperty("INTERNAL_SECRET", secret);
  Logger.log("[INFO] Test suite set INTERNAL_SECRET Script Property for auth tests.");
  return secret;
}
