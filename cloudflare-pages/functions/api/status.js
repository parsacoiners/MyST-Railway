// Pages Function: GET /api/status
//
// Proxies the Mysterium Node UI healthcheck so the companion site's
// "node status" button works without CORS problems.
//
// Configure in Cloudflare Pages → Settings → Environment variables
// (Production):
//
//   MYST_NODE_URL=https://<your-app>.up.railway.app
//
// The URL comes only from the env var (never from the request), so this
// is not an open proxy. MYST_NODE_URL is your node's public Node UI
// address — not a secret. Redeploy after changing it.

function jsonResponse(payload, status) {
  return new Response(JSON.stringify(payload, null, 2), {
    status: status || 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

export async function onRequestGet(context) {
  const target = (context.env.MYST_NODE_URL || "").trim().replace(/\/+$/, "");

  if (!target) {
    return jsonResponse({
      configured: false,
      ok: false,
      message:
        "MYST_NODE_URL is not set. In Cloudflare Pages go to Settings → Environment variables (Production), set MYST_NODE_URL to your Node UI URL (e.g. https://<your-app>.up.railway.app), then redeploy.",
    });
  }

  let base;
  try {
    base = new URL(target);
    if (base.protocol !== "https:" && base.protocol !== "http:") {
      throw new Error("unsupported protocol: " + base.protocol);
    }
  } catch (err) {
    return jsonResponse({ configured: true, ok: false, error: "Invalid MYST_NODE_URL: " + err.message }, 502);
  }

  try {
    const res = await fetch(base.origin + "/tequilapi/healthcheck", {
      headers: { accept: "application/json" },
    });
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (_) {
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
}
