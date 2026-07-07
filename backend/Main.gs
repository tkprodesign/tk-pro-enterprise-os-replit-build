/**
 * ============================================================
 * TK Pro Enterprise OS
 * Version: 0.4.0
 * File: Main.gs
 * ============================================================
 *
 * Google Apps Script entry point.
 * All requests enter here and are forwarded to the Router.
 *
 * GET  — action and parameters passed as query strings.
 * POST — action and data passed as a JSON body.
 */

function doGet(e) {
  try {

    const action = (e && e.parameter && e.parameter.action) || ACTIONS.PING;
    const data   = e && e.parameter ? e.parameter : {};

    // Strip action from data to avoid duplication
    delete data.action;

    const request = { action, data };

    LoggerService.info("doGet()", { action });

    return Router.route(request);

  } catch (error) {
    LoggerService.error("doGet() uncaught", error);
    return Response.error(error.message, HTTP.INTERNAL_SERVER_ERROR);
  }
}

function doPost(e) {
  try {

    const body = e && e.postData && e.postData.contents
      ? Helpers.parseJson(e.postData.contents)
      : {};

    if (!body) {
      return Response.error("Invalid JSON body.", HTTP.BAD_REQUEST);
    }

    LoggerService.info("doPost()", { action: body.action });

    return Router.route(body);

  } catch (error) {
    LoggerService.error("doPost() uncaught", error);
    return Response.error(error.message, HTTP.INTERNAL_SERVER_ERROR);
  }
}
