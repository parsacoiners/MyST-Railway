// Pages Function: POST /api/cf-proxy
//
// Same-origin proxy to api.cloudflare.com so the Page Maker works when
// hosted on Cloudflare Pages itself (pages.dev), immune to any browser
// CORS limits against the Cloudflare API.
//
// Browser request:
//   POST /api/cf-proxy
//   x-cf-auth:   <user's Cloudflare API token>
//   x-cf-path:   /accounts/...        (API path, may include ?query)
//   x-cf-method: GET | POST
//   body:        JSON string or multipart FormData (forwarded verbatim)
//
// The function forwards the request to
//   https://api.cloudflare.com/client/v4<path>
// with Authorization: Bearer <token>, and returns the upstream status
// and body unchanged (Cloudflare's {success, errors, result} shape is
// preserved so the Maker's error handling stays identical).
//
// Safety: only /user/* and /accounts/* paths and GET/POST are allowed,
// so this cannot be used as a general open proxy. The token is used
// in-memory for this single request and is never stored or logged.

function jsonResponse(payload, status) {
  return new Response(JSON.stringify(payload), {
    status: status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function isAllowedPath(path) {
  var clean = String(path || "").split("?")[0];
  return (
    clean === "/accounts" ||
    clean.indexOf("/accounts/") === 0 ||
    clean.indexOf("/user/") === 0
  );
}

export async function onRequestPost(context) {
  var req = context.request;
  var auth = req.headers.get("x-cf-auth");
  var path = req.headers.get("x-cf-path") || "";
  var method = (req.headers.get("x-cf-method") || "GET").toUpperCase();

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
  var contentType = req.headers.get("content-type");
  if (contentType) headers["Content-Type"] = contentType;

  var init = { method: method, headers: headers };
  if (method !== "GET") {
    init.body = await req.arrayBuffer();
  }

  try {
    var upstream = await fetch("https://api.cloudflare.com/client/v4" + path, init);
    var text = await upstream.text();
    return new Response(text, {
      status: upstream.status,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  } catch (err) {
    return jsonResponse(
      {
        success: false,
        errors: [{ code: 0, message: "Proxy fetch failed: " + (err && err.message ? err.message : err) }],
      },
      502
    );
  }
}

// Also handle any other verb routed here the same way (Maker only POSTs).
export const onRequest = onRequestPost;
