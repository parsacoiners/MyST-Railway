// Netlify Function: /.netlify/functions/status  (rewritten from /api/status)
//
// Twin of the Cloudflare Pages Function (cloudflare-pages/functions/api/status.js):
// proxies the Mysterium Node UI healthcheck for the site's status widget.
//
// Configure in Netlify → Site settings → Environment variables:
//   MYST_NODE_URL=https://<your-app>.up.railway.app
// (then redeploy). The URL comes only from the env var, never from the
// request, so this is not an open proxy. MYST_NODE_URL is your node's
// public Node UI address — not a secret.

function jsonResponse(payload, status) {
  return {
    statusCode: status || 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
    body: JSON.stringify(payload, null, 2),
  };
}

exports.handler = async function () {
  var target = (process.env.MYST_NODE_URL || "").trim().replace(/\/+$/, "");

  if (!target) {
    return jsonResponse({
      configured: false,
      ok: false,
      message:
        "MYST_NODE_URL is not set. In Netlify go to Site settings → Environment variables, set MYST_NODE_URL to your Node UI URL (e.g. https://<your-app>.up.railway.app), then redeploy.",
    });
  }

  var base;
  try {
    base = new URL(target);
    if (base.protocol !== "https:" && base.protocol !== "http:") {
      throw new Error("unsupported protocol: " + base.protocol);
    }
  } catch (err) {
    return jsonResponse({ configured: true, ok: false, error: "Invalid MYST_NODE_URL: " + err.message }, 502);
  }

  try {
    var res = await fetch(base.origin + "/tequilapi/healthcheck", {
      headers: { accept: "application/json" },
    });
    var text = await res.text();
    var data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      data = text;
    }
    return jsonResponse(
      {
        configured: true,
        nodeUrl: base.origin,
        ok: res.ok,
        healthcheckStatus: res.status,
        data: data,
      },
      res.ok ? 200 : 502
    );
  } catch (err) {
    return jsonResponse(
      { configured: true, nodeUrl: base.origin, ok: false, error: String(err && err.message ? err.message : err) },
      502
    );
  }
};
