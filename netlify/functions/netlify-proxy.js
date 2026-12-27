// Netlify Function: /.netlify/functions/netlify-proxy (rewritten from /api/netlify-proxy)
//
// Twin of the Cloudflare Pages Function (functions/api/netlify-proxy.js):
// same-origin proxy to api.netlify.com for the Page Maker's Netlify mode.
//
// Browser request: POST /api/netlify-proxy with headers
//   x-nf-auth:   <user's Netlify personal access token>
//   x-nf-path:   /api/v1/...          (may include ?query)
//   x-nf-method: GET | POST | PUT
//   body:        JSON string or raw file bytes (forwarded verbatim)
//
// Safety: only /api/v1/sites*, /api/v1/deploys/* and /api/v1/user are
// allowed. The token is used in-memory per request, never stored/logged.
// Upstream status/body are returned unchanged.

function header(event, name) {
  var headers = event.headers || {};
  return headers[name] || headers[name.toLowerCase()] || headers[name.toUpperCase()] || null;
}

function jsonResponse(payload, status) {
  return {
    statusCode: status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
    body: JSON.stringify(payload),
  };
}

function isAllowedPath(path) {
  var clean = String(path || "").split("?")[0];
  return (
    clean === "/api/v1/user" ||
    clean.indexOf("/api/v1/sites") === 0 ||
    clean.indexOf("/api/v1/deploys/") === 0
  );
}

exports.handler = async function (event) {
  var auth = header(event, "x-nf-auth");
  var path = header(event, "x-nf-path") || "";
  var method = (header(event, "x-nf-method") || event.httpMethod || "GET").toUpperCase();

  if (!auth) {
    return jsonResponse(
      { success: false, errors: [{ code: 9109, message: "Missing x-nf-auth header" }] },
      401
    );
  }
  if (!isAllowedPath(path)) {
    return jsonResponse(
      { success: false, errors: [{ code: 10001, message: "Path not allowed: " + path }] },
      403
    );
  }
  if (method !== "GET" && method !== "POST" && method !== "PUT") {
    return jsonResponse(
      { success: false, errors: [{ code: 10002, message: "Method not allowed: " + method }] },
      405
    );
  }

  var headers = { Authorization: "Bearer " + auth };
  var contentType = header(event, "content-type");
  if (contentType) headers["Content-Type"] = contentType;

  var init = { method: method, headers: headers };
  if (method !== "GET" && event.body) {
    init.body = event.isBase64Encoded
      ? Buffer.from(event.body, "base64")
      : event.body;
  }

  try {
    var upstream = await fetch("https://api.netlify.com" + path, init);
    var text = await upstream.text();
    return {
      statusCode: upstream.status,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
      },
      body: text,
    };
  } catch (err) {
    return jsonResponse(
      {
        success: false,
        errors: [{ code: 0, message: "Proxy fetch failed: " + (err && err.message ? err.message : err) }],
      },
      502
    );
  }
};
