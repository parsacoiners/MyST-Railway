// Netlify Function: /.netlify/functions/cf-proxy  (rewritten from /api/cf-proxy)
//
// Same-origin proxy to api.cloudflare.com so the Page Maker works when
// hosted on Netlify (and on Cloudflare Pages via the twin Pages Function),
// immune to browser CORS limits against the Cloudflare API.
//
// Browser request (see cloudflare-pages/assets/maker.js):
//   POST /api/cf-proxy
//   x-cf-auth:   <user's Cloudflare API token>
//   x-cf-path:   /accounts/...        (API path, may include ?query)
//   x-cf-method: GET | POST
//   body:        JSON string or multipart FormData (forwarded verbatim)
//
// Safety: only /user/* and /accounts/* paths and GET/POST are allowed.
// The token is used in-memory for this single request and never stored
// or logged. Upstream status/body are returned unchanged (Cloudflare's
// {success, errors, result} shape is preserved).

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
    clean === "/accounts" ||
    clean.indexOf("/accounts/") === 0 ||
    clean.indexOf("/user/") === 0
  );
}

exports.handler = async function (event) {
  var auth = header(event, "x-cf-auth");
  var path = header(event, "x-cf-path") || "";
  var method = (header(event, "x-cf-method") || event.httpMethod || "GET").toUpperCase();

  if (!auth) {
    return jsonResponse(
      { success: false, errors: [{ code: 9109, message: "Missing x-cf-auth header" }] },
      401
    );
  }
  if (!isAllowedPath(path)) {
    return jsonResponse(
      { success: false, errors: [{ code: 10001, message: "Path not allowed: " + path }] },
      403
    );
  }
  if (method !== "GET" && method !== "POST") {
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
    // Netlify/Lambda base64-encodes binary bodies (e.g. multipart).
    init.body = event.isBase64Encoded
      ? Buffer.from(event.body, "base64")
      : event.body;
  }

  try {
    var upstream = await fetch("https://api.cloudflare.com/client/v4" + path, init);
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
