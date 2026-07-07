# TK Pro Enterprise OS — Testing Guide

## Overview

The project has three complementary test layers:

1. Node-based static contract tests in `tests/static.test.js` for repository checks that do not require Google credentials.
2. Optional live integration tests in `tests/integration.test.js` for deployed Worker → Apps Script verification.
3. Apps Script runtime tests in `backend/Test.gs` that run directly in the Google Apps Script editor.

The Apps Script test framework (`TestRunner`) provides simple `assert()` and `assertEqual()` helpers that log PASS/FAIL to the execution log.

---

## Running Tests

### Local static contract tests

Run from the repository root:

```bash
npm test
```

Coverage includes:

| Contract | Purpose |
|----------|---------|
| ServiceRegistry registration | Confirms v1 services are registered for discovery |
| Manifest/action constants | Confirms every manifest action has an `ACTIONS` constant |
| Action uniqueness | Prevents two services from claiming the same action |
| CLI manifest wiring | Confirms `tk.commands.json` commands are implemented |

### Live integration tests

Live tests are skipped automatically unless deployment environment variables are configured:

```bash
TKPRO_WORKER_URL="https://your-worker.workers.dev" TKPRO_API_KEY="your-api-key" npm test
```

Coverage includes API-key rejection plus live `ping`, `system.health`, and `system.describe` checks through the Worker and Apps Script backend.

### Apps Script full suite

1. Open the Apps Script project at [script.google.com](https://script.google.com)
2. Select the function `runAllTests` from the function dropdown
3. Click **Run**
4. View output in **Execution log**

### Individual test groups

| Function | Coverage |
|----------|---------|
| `testHelpers()` | Helpers utility functions |
| `testValidation()` | Validation module |
| `testConstants()` | HTTP, STATUS, ACTIONS constants |
| `testRegistry()` | ServiceRegistry init, resolution, describe |
| `testSystem()` | System.describe(), System.health() |
| `testRouter()` | Router.route() dispatch |

---

## Test Framework API

```javascript
// Assert a condition is truthy
TestRunner.assert(condition, "label");

// Assert two values are deeply equal
TestRunner.assertEqual(actual, expected, "label");

// Print pass/fail summary and reset
TestRunner.summary();
```

---

## Adding Tests

Add a new `testMyService()` function to `Test.gs` and call it from `runAllTests()`:

```javascript
function testMyService() {
  Logger.log("\n── MyService ────────────────────────────");

  // Test via Router
  const result = Helpers.parseJson(
    Router.route({ action: "myservice.action", data: { param1: "value" } }).getContent()
  );
  TestRunner.assert(result.status === "success",  "myservice.action → success");
  TestRunner.assert(result.data !== null,          "myservice.action → has data");

  // Test error handling
  const err = Helpers.parseJson(
    Router.route({ action: "myservice.action", data: {} }).getContent()
  );
  TestRunner.assert(err.status === "error",        "missing param → error");
  TestRunner.assert(err.code === 500,              "missing param → 500");

  TestRunner.summary();
}
```

---

## Integration Testing

For launch-readiness checks, use the CLI doctor command after configuring `.tk-config.json` or `TKPRO_WORKER_URL` / `TKPRO_API_KEY`:

```bash
node scripts/tk.js doctor
```

For quick manual end-to-end checks (Worker → Apps Script), use the CLI:

```bash
node scripts/tk.js ping
node scripts/tk.js health
node scripts/tk.js describe
```

For automated live checks, configure `TKPRO_WORKER_URL` and `TKPRO_API_KEY`, then run `npm test`.
