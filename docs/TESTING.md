# TK Pro Enterprise OS — Testing Guide

## Overview

The project has two complementary test layers:

1. Node-based static contract tests in `tests/static.test.js` for repository checks that do not require Google credentials.
2. Apps Script runtime tests in `backend/Test.gs` that run directly in the Google Apps Script editor.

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

For end-to-end integration tests (Worker → Apps Script), use the CLI:

```bash
node scripts/tk.js ping
node scripts/tk.js health
node scripts/tk.js describe
```

A full integration test runner is planned for `tests/` in v0.5.0.
