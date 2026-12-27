// Pages Function: POST /api/netlify-proxy
//
// Same-origin proxy to api.netlify.com so the Page Maker's Netlify mode
// works when the Maker page itself is hosted on Cloudflare Pages
// (and, via its twin Netlify Function, on Netlify). On GitHub Pages
// there is no Function, so the Maker falls back to calling the
// Netlify API directly from the browser.
//
// Browser request:
//   POST /api/netlify-proxy
//   x-nf-auth:   <user's Netlify personal access token>
//   x-nf-path:   /api/v1/...          (API path, may include ?query)
//   x-nf-method: GET | POST | PUT
//   body:        JSON string or raw file bytes (forwarded verbatim)
//
// Safety: only /api/v1/sites*, /api/v1/deploys/* and /api/v1/user are
// allowed. The token is used in-memory for this single request and is
// never stored or logged. Upstream status/body are returned unchanged.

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
    clean === "/api/v1/user" ||
    clean.indexOf("/api/v1/sites") === 0 ||
    clean.indexOf("/api/v1/deploys/") === 0
  );
}

export async function onRequestPost(context) {
  var req = context.request;
  var auth = req.headers.get("x-nf-auth");
  var path = req.headers.get("x-nf-path") || "";
  var method = (req.headers.get("x-nf-method") || "GET").toUpperCase();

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
  var contentType = req.headers.get("content-type");
  if (contentType) headers["Content-Type"] = contentType;

  var init = { method: method, headers: headers };
  if (method !== "GET") {
    init.body = await req.arrayBuffer();
  }

  try {
    var upstream = await fetch("https://api.netlify.com" + path, init);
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

export const onRequest = onRequestPost;
