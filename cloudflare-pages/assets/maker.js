/* MyST-Railway — GitHub Page Maker (runs entirely in the browser).
 *
 * Enter a GitHub token + a desired count, and this creates that many
 * standalone HTML pages in the target repo under
 *   cloudflare-pages/generated/<prefix>-<i>.html
 * in ONE commit (via the Git Data API: blob → tree → commit → ref),
 * so the GitHub Pages / Cloudflare Pages deploy picks them all up at once.
 *
 * The token is used only for requests to api.github.com from this tab.
 * It is never stored, logged, or sent anywhere else.
 */
(function () {
  "use strict";

  var MAX_PAGES = 200;
  var GENERATED_DIR = "cloudflare-pages/generated";

  var TEXT = {
    fa: {
      start: "شروع ساخت صفحات…",
      tokenMissing: "توکن گیت‌هاب را وارد کنید.",
      repoBad: "ریپو باید به شکل owner/repo باشد (مثلاً parsacoiners/MyST-Railway).",
      countBad: "تعداد باید عدد صحیح بین ۱ تا ۲۰۰ باشد.",
      prefixBad: "نام پایه فقط می‌تواند شامل حروف انگلیسی، عدد، خط تیره و آندرلاین باشد و با حرف یا عدد شروع شود.",
      branchMissing: "نام برنچ را وارد کنید.",
      repoOk: "ریپو پیدا شد: ",
      refOk: "برنچ پیدا شد (آخرین کامیت: ",
      blobs: "در حال ساخت فایل‌ها… ",
      blobDone: "فایل ساخته شد: ",
      treeOk: "درخت (tree) ساخته شد — همه فایل‌ها در یک کامیت قرار می‌گیرند.",
      commitOk: "کامیت ساخته شد: ",
      refUpdated: "برنچ به‌روزرسانی شد. 🎉",
      done: "تمام شد! ",
      failed: "خطا: ",
      badCredentials: "توکن نامعتبر است یا مجوز کافی ندارد (به راهنمای توکن در بالای فرم نگاه کنید).",
      notFound: "ریپو یا برنچ پیدا نشد. نام ریپو و برنچ را بررسی کنید.",
      rateLimit: "سقف استفاده از API گیت‌هاب رد شده؛ کمی صبر کنید و دوباره تلاش کنید.",
      backHome: "بازگشت به صفحه اصلی سایت",
      madeOn: "ساخته‌شده در ",
      of: "از",
      pageWord: "صفحه",
      generatedWith: "این صفحه با صفحه‌ساز MyST-Railway ساخته شده است.",
      defaultText: "اگر این صفحه را می‌بینید، یعنی ساخت خودکار صفحات روی گیت‌هاب و انتشار روی GitHub Pages با موفقیت انجام شده است."
    },
    en: {
      start: "Creating pages…",
      tokenMissing: "Enter your GitHub token.",
      repoBad: "Repository must look like owner/repo (e.g. parsacoiners/MyST-Railway).",
      countBad: "Count must be a whole number between 1 and 200.",
      prefixBad: "Base name may only contain letters, digits, hyphens and underscores, and must start with a letter or digit.",
      branchMissing: "Enter a branch name.",
      repoOk: "Repository found: ",
      refOk: "Branch found (head commit: ",
      blobs: "Creating files… ",
      blobDone: "Created file: ",
      treeOk: "Tree created — all files go into a single commit.",
      commitOk: "Commit created: ",
      refUpdated: "Branch updated. 🎉",
      done: "Done! ",
      failed: "Error: ",
      badCredentials: "Token is invalid or lacks permission (see the token hint at the top of the form).",
      notFound: "Repository or branch not found. Check the repo and branch names.",
      rateLimit: "GitHub API rate limit exceeded; wait a bit and try again.",
      backHome: "Back to the site home page",
      madeOn: "Created on ",
      of: "of",
      pageWord: "Page",
      generatedWith: "This page was generated with the MyST-Railway Page Maker.",
      defaultText: "If you can see this page, automatic page creation on GitHub and publishing via GitHub Pages worked."
    }
  };

  function t(lang) {
    return TEXT[lang === "en" ? "en" : "fa"];
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // UTF-8 → base64 (btoa alone only handles Latin-1).
  function utf8ToBase64(str) {
    var bytes = new TextEncoder().encode(String(str));
    var bin = "";
    var chunk = 0x8000;
    for (var i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  function parseRepo(raw) {
    var parts = String(raw || "").trim().split("/");
    if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
    return { owner: parts[0].trim(), repo: parts[1].trim() };
  }

  function validateInputs(values, lang) {
    var msg = t(lang);
    var token = String(values.token || "").trim();
    if (!token) throw new Error(msg.tokenMissing);

    var parsed = parseRepo(values.repo);
    if (!parsed) throw new Error(msg.repoBad);

    var count = Number(values.count);
    if (!Number.isInteger(count) || count < 1 || count > MAX_PAGES) throw new Error(msg.countBad);

    var prefix = String(values.prefix || "").trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9_-]*$/.test(prefix)) throw new Error(msg.prefixBad);

    var branch = String(values.branch || "").trim();
    if (!branch) throw new Error(msg.branchMissing);

    return {
      token: token,
      owner: parsed.owner,
      repo: parsed.repo,
      branch: branch,
      count: count,
      prefix: prefix,
      customText: String(values.customText || "").trim()
    };
  }

  function buildPageHtml(opts) {
    var lang = opts.lang === "en" ? "en" : "fa";
    var msg = t(lang);
    var title = escapeHtml(opts.customText || (opts.prefix + "-" + opts.index));
    var body = escapeHtml(opts.customText || msg.defaultText);
    var dir = lang === "fa" ? "rtl" : "ltr";
    var dateStr = "";
    try {
      dateStr = new Date().toLocaleString(lang === "fa" ? "fa-IR" : "en-US");
    } catch (e) {
      dateStr = new Date().toISOString();
    }

    return [
      "<!DOCTYPE html>",
      '<html lang="' + lang + '" dir="' + dir + '">',
      "<head>",
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      "<title>" + title + " | " + escapeHtml(opts.prefix) + "-" + opts.index + "</title>",
      "<style>",
      "body{margin:0;font-family:Segoe UI,Tahoma,Arial,sans-serif;background:#0b0d12;color:#eef1f8;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px}",
      ".card{max-width:640px;background:#171b28;border:1px solid #262c40;border-radius:16px;padding:28px;text-align:center}",
      ".badge{display:inline-block;background:#6c47ff;color:#fff;border-radius:999px;padding:4px 14px;font-size:.9rem}",
      ".meta{color:#a7b0c5;font-size:.9rem}",
      "a{color:#00d4a6}",
      "</style>",
      "</head>",
      "<body>",
      '<main class="card">',
      '<p class="badge">' + msg.pageWord + " " + opts.index + " " + msg.of + " " + opts.total + "</p>",
      "<h1>" + title + "</h1>",
      "<p>" + body + "</p>",
      '<p class="meta">' + msg.madeOn + escapeHtml(dateStr) + " · " + msg.generatedWith + "</p>",
      '<p><a href="../index.html">' + msg.backHome + '</a> · <a href="../maker.html">Page Maker</a></p>',
      "</main>",
      "</body>",
      "</html>",
      ""
    ].join("\n");
  }

  // Ready-to-run VPS kit (docker-compose) for one node slot. The MystNodes
  // key is referenced via ${MYSTNODES_API_KEY} from a local .env file — it is
  // never written into this file. On boot the node auto-claims on MystNodes
  // and starts its scraping/data_transfer services.
  function buildSlotCompose(slotName) {
    var safe = String(slotName || "slot").replace(/[^a-z0-9-]/g, "-").replace(/^-+|-+$/g, "") || "slot";
    return [
      "# MyST-Railway node slot: " + safe,
      "# VPS kit. Put MYSTNODES_API_KEY in a .env file next to this compose, then:",
      "#   docker compose -f docker-compose." + safe + ".yml up -d",
      "# The node connects to MystNodes by itself at boot, auto-claims, and",
      "# starts its earning services (scraping/data_transfer).",
      "services:",
      "  myst-" + safe + ":",
      "    image: mysteriumnetwork/myst:latest",
      "    container_name: myst-" + safe,
      "    restart: unless-stopped",
      "    cap_add:",
      "      - NET_ADMIN",
      "    network_mode: host",
      "    environment:",
      "      - MYSTNODES_API_KEY=${MYSTNODES_API_KEY:?set MYSTNODES_API_KEY in .env}",
      "    volumes:",
      "      - myst-data-" + safe + ":/var/lib/mysterium-node",
      "    command:",
      "      - --mmn.api-key=${MYSTNODES_API_KEY}",
      "      - --ui.address=0.0.0.0",
      "      - --ui.port=4449",
      "      - service",
      "      - --agreed-terms-and-conditions",
      "      - --active-services=scraping,data_transfer,monitoring",
      "",
      "volumes:",
      "  myst-data-" + safe + ":",
      ""
    ].join("\n");
  }

  // Per-slot activation landing page deployed to each Cloudflare project.
  // SECURITY BY DESIGN: this builder never accepts or embeds any token —
  // the MystNodes key stays local (env file download in the Maker tab only).
  // The real auto-activation happens on the node itself: when a node boots
  // with MYSTNODES_API_KEY in its env, it signs a claim request to MystNodes
  // and starts its services automatically (see docker-entrypoint.sh).
  function buildActivationHtml(opts) {
    var lang = opts.lang === "en" ? "en" : "fa";
    var fa = lang === "fa";
    var dir = fa ? "rtl" : "ltr";
    var slot = escapeHtml(opts.slotName);
    var counter = fa
      ? "اسلات نود " + opts.index + " از " + opts.total
      : "Node slot " + opts.index + " of " + opts.total;
    var title = slot + (fa ? " | فعال‌سازی نود" : " | Node activation");
    var steps = fa ? [
      "با دکمه‌ی زیر روی Railway یک سرویس بسازید (یا روی VPS با docker-compose.yml).",
      "یک Volume روی مسیر /var/lib/mysterium-node وصل کنید.",
      "در Variables این متغیر را بگذارید: MYSTNODES_API_KEY=<توکن MystNodes شما> — همان توکنی که در صفحه‌ساز زدید و در فایل env دانلودی هم هست.",
      "Redeploy کنید: نود خودش به MystNodes وصل می‌شود، خودکار claim می‌شود و سرویس‌های درآمدزا (scraping / data_transfer) شروع به کار می‌کنند. بعد از آن فقط بلانس را در داشبورد MystNodes ببینید."
    ] : [
      "Create a service on Railway with the button below (or use docker-compose.yml on a VPS).",
      "Attach a Volume at /var/lib/mysterium-node.",
      "Set this variable: MYSTNODES_API_KEY=<your MystNodes token> — the same token you entered in the Page Maker (also in the downloaded env file).",
      "Redeploy: the node connects to MystNodes by itself, auto-claims, and starts its earning services (scraping / data_transfer). Then just watch your balance in the MystNodes dashboard."
    ];
    var stepsHtml = steps.map(function (s) { return "<li>" + escapeHtml(s) + "</li>"; }).join("");
    var dateStr = new Date().toISOString();
    return [
      "<!DOCTYPE html>",
      '<html lang="' + lang + '" dir="' + dir + '">',
      "<head>",
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      "<title>" + escapeHtml(title) + "</title>",
      "<style>",
      "body{margin:0;font-family:Segoe UI,Tahoma,Arial,sans-serif;background:#0b0d12;color:#eef1f8;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px}",
      ".card{max-width:680px;width:100%;background:#171b28;border:1px solid #262c40;border-radius:16px;padding:28px}",
      ".badge{display:inline-block;background:#6c47ff;color:#fff;border-radius:999px;padding:4px 14px;font-size:.9rem}",
      ".btn{display:inline-block;background:linear-gradient(135deg,#6c47ff,#8b5bff);color:#fff;text-decoration:none;border-radius:10px;padding:10px 18px;font-weight:700;margin-top:8px}",
      ".alt{background:#131722;border:1px solid #262c40;color:#00d4a6}",
      ".meta{color:#a7b0c5;font-size:.9rem}",
      "code{direction:ltr;background:#0a0c11;border:1px solid #262c40;border-radius:6px;padding:1px 6px;font-size:.9em}",
      "a{color:#00d4a6}",
      "</style>",
      "</head>",
      "<body>",
      '<main class="card">',
      '<p class="badge">' + escapeHtml(counter) + "</p>",
      "<h1>" + slot + "</h1>",
      "<p>" + escapeHtml(fa
        ? "این صفحه برای یک اسلات نود ساخته شده است. Cloudflare فقط میزبان این صفحه است؛ خودِ نود VPN روی Railway/VPS اجرا می‌شود و با توکن MystNodes به‌صورت خودکار وصل، claim و فعال می‌شود."
        : "This page belongs to one node slot. Cloudflare only hosts this page; the VPN node itself runs on Railway/VPS and connects, claims and activates automatically with the MystNodes token.") + "</p>",
      "<ol>" + stepsHtml + "</ol>",
      '<p><a class="btn" href="https://railway.com/new/template?template=https://github.com/parsacoiners/MyST-Railway" target="_blank" rel="noopener">' + (fa ? "🚀 استقرار روی Railway" : "🚀 Deploy on Railway") + "</a> ",
      '<a class="btn alt" href="https://parsacoiners.github.io/MyST-Railway/maker.html" target="_blank" rel="noopener">' + (fa ? "📄 صفحه‌ساز" : "📄 Page Maker") + "</a></p>",
      '<p class="meta">' + escapeHtml(dateStr) + "</p>",
      "</main>",
      "</body>",
      "</html>",
      ""
    ].join("\n");
  }

  function friendlyError(err, lang) {
    var msg = t(lang);
    if (err && err.status === 401) return msg.badCredentials;
    if (err && err.status === 403) {
      return msg.badCredentials + " (403)";
    }
    if (err && err.status === 404) return msg.notFound;
    if (err && err.status === 429) return msg.rateLimit;
    return (err && err.message) || String(err);
  }

  async function gh(token, method, path, body) {
    var res = await fetch("https://api.github.com" + path, {
      method: method,
      headers: {
        "Accept": "application/vnd.github+json",
        "Authorization": "Bearer " + token,
        "X-GitHub-Api-Version": "2022-11-28"
      },
      body: body ? JSON.stringify(body) : undefined
    });
    var data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    if (!res.ok) {
      var err = new Error(data && data.message ? data.message : "HTTP " + res.status);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  function encBranch(branch) {
    return branch.split("/").map(encodeURIComponent).join("/");
  }

  async function createPages(input, lang, log) {
    var msg = t(lang);
    var repoPath = "/repos/" + encodeURIComponent(input.owner) + "/" + encodeURIComponent(input.repo);

    var repo = await gh(input.token, "GET", repoPath);
    log(msg.repoOk + repo.full_name);

    var refPath = repoPath + "/git/ref/heads/" + encBranch(input.branch);
    var ref = await gh(input.token, "GET", refPath);
    var baseSha = ref.object.sha;
    log(msg.refOk + baseSha.slice(0, 7) + ")");

    var baseCommit = await gh(input.token, "GET", repoPath + "/git/commits/" + baseSha);
    var baseTree = baseCommit.tree.sha;

    var treeEntries = [];
    var files = [];
    for (var i = 1; i <= input.count; i++) {
      var html = buildPageHtml({
        lang: lang,
        index: i,
        total: input.count,
        prefix: input.prefix,
        customText: input.customText
      });
      var blob = await gh(input.token, "POST", repoPath + "/git/blobs", {
        content: utf8ToBase64(html),
        encoding: "base64"
      });
      var filePath = GENERATED_DIR + "/" + input.prefix + "-" + i + ".html";
      treeEntries.push({ path: filePath, mode: "100644", type: "blob", sha: blob.sha });
      files.push(filePath);
      log(msg.blobs + i + "/" + input.count + " — " + msg.blobDone + filePath);
    }

    var tree = await gh(input.token, "POST", repoPath + "/git/trees", {
      base_tree: baseTree,
      tree: treeEntries
    });
    log(msg.treeOk);

    var commit = await gh(input.token, "POST", repoPath + "/git/commits", {
      message: "Add " + input.count + " generated page(s) via MyST-Railway Page Maker",
      tree: tree.sha,
      parents: [baseSha]
    });
    log(msg.commitOk + commit.sha.slice(0, 7));

    await gh(input.token, "PATCH", refPath, { sha: commit.sha, force: false });
    log(msg.refUpdated);
    log(msg.done + input.count + " × " + GENERATED_DIR + "/" + input.prefix + "-N.html");

    return { files: files, commitSha: commit.sha };
  }

  function liveUrl(input, filePath) {
    var rel = filePath.replace(/^cloudflare-pages\//, "");
    if (input.repo.toLowerCase().endsWith(".github.io")) {
      return "https://" + input.owner + ".github.io/" + rel;
    }
    return "https://" + input.owner + ".github.io/" + input.repo + "/" + rel;
  }

  /* ================= Cloudflare mode =================
   *
   * Creates Cloudflare Pages projects with a user API token and deploys a
   * generated index.html to each via the Direct Upload API:
   *   verify token → resolve account → list projects → create project(s)
   *   → GET upload-token (JWT) → POST /pages/assets/upload
   *   → POST /pages/assets/upsert-hashes → POST .../deployments (multipart)
   * The asset hash is Cloudflare's/Wrangler's: blake3(base64(bytes)+ext)[:32].
   * The token is used only for api.cloudflare.com requests from this tab.
   */

  var MAX_CF_PAGES = 100;

  var CF_TEXT = {
    fa: {
      start: "شروع ساخت در کلادفلر…",
      tokenMissing: "توکن API کلادفلر را وارد کنید.",
      accountBad: "Account ID باید ۳۲ کاراکتر هگز باشد (یا خالی بگذارید تا خودکار پیدا شود).",
      accountNotFound: "هیچ اکانتی با این توکن پیدا نشد؛ Account ID را دستی وارد کنید.",
      countBad: "تعداد باید عدد صحیح بین ۱ تا ۱۰۰ باشد.",
      prefixBad: "نام پایه باید با حرف کوچک شروع شود و فقط شامل حروف کوچک، عدد و خط تیره باشد (حداکثر ۵۰ کاراکتر).",
      branchBad: "Production branch را بدون فاصله وارد کنید.",
      verifyOk: "توکن تأیید شد ✓",
      tokenInvalid: "توکن نامعتبر است یا منقضی شده؛ یک توکن جدید بسازید.",
      networkFail: "ارتباط با api.cloudflare.com برقرار نشد (احتمالاً محدودیت CORS مرورگر). جزئیات در کنسول (F12) است.",
      accountGiven: "استفاده از Account ID واردشده: ",
      accountAuto: "Account ID پیدا شد: ",
      accountMulti: "اکانت‌های دیگر این توکن: ",
      projectsFound: "پروژه‌های موجود در اکانت: ",
      projectExists: "از قبل هست؛ روی همان دیپلوی می‌شود: ",
      creating: "در حال ساخت پروژه ",
      created: "ساخته شد: ",
      deploying: "در حال دیپلوی index.html برای ",
      deployed: "دیپلوی شد: ",
      deployFailed: "پروژه ساخته شد ولی دیپلوی خطا داد — ",
      createFailed: "ساخت پروژه ناموفق بود — ",
      upsertWarn: "هشدار: ثبت هش انجام نشد (ادامه می‌دهیم): ",
      downloadHint: "دانلود index.html برای آپلود دستی",
      done: "تمام شد! 🎉",
      mystnodesBad: "توکن MystNodes خیلی کوتاه است (حداقل ۸ کاراکتر).",
      activateStart: "مرحله ۲ — آماده‌سازی فعال‌سازی خودکار همه‌ی اسلات‌ها با MystNodes…",
      slotReady: "اسلات آماده اتصال خودکار به MystNodes: ",
      envHintLog: "کلید فقط همین‌جا (مرورگر شما) نشان داده می‌شود؛ داخل صفحه‌ی عمومی منتشر نمی‌شود",
      envDownload: "دانلود فایل env فعال‌سازی MystNodes (خصوصی، فقط روی دستگاه شما)",
      kitDownload: "دانلود کیت VPS این اسلات (docker-compose)",
      noKeyWarn: "توکن MystNodes وارد نشد؛ صفحات فعال‌سازی بدون کلید ساخته شدند (کلید را بعداً روی هر نود بگذارید).",
      failed: "خطا: "
    },
    en: {
      start: "Creating on Cloudflare…",
      tokenMissing: "Enter your Cloudflare API token.",
      accountBad: "Account ID must be 32 hex characters (or leave empty for auto-detect).",
      accountNotFound: "No account found for this token; enter the Account ID manually.",
      countBad: "Count must be a whole number between 1 and 100.",
      prefixBad: "Base name must start with a lowercase letter and contain only lowercase letters, digits and hyphens (max 50 chars).",
      branchBad: "Enter the production branch without spaces.",
      verifyOk: "Token verified ✓",
      tokenInvalid: "Token is invalid or expired; create a new one.",
      networkFail: "Could not reach api.cloudflare.com (likely a browser CORS limit). Details in the console (F12).",
      accountGiven: "Using the Account ID you entered: ",
      accountAuto: "Account ID auto-detected: ",
      accountMulti: "Other accounts for this token: ",
      projectsFound: "Existing projects in the account: ",
      projectExists: "Already exists; deploying to it: ",
      creating: "Creating project ",
      created: "Created: ",
      deploying: "Deploying index.html to ",
      deployed: "Deployed: ",
      deployFailed: "Project created but the deploy failed — ",
      createFailed: "Project creation failed — ",
      upsertWarn: "Warning: hash upsert failed (continuing): ",
      downloadHint: "Download index.html for manual upload",
      done: "Done! 🎉",
      mystnodesBad: "MystNodes token is too short (minimum 8 characters).",
      activateStart: "Step 2 — preparing automatic MystNodes activation for all slots…",
      slotReady: "Slot ready for auto-connect to MystNodes: ",
      envHintLog: "key shown only here in your browser; never published inside the public page",
      envDownload: "Download the MystNodes activation env file (private, local only)",
      kitDownload: "Download VPS node kit for this slot (docker-compose)",
      noKeyWarn: "No MystNodes token entered; activation pages were created without a key (set it on each node later).",
      failed: "Error: "
    }
  };

  function cfT(lang) {
    return CF_TEXT[lang === "en" ? "en" : "fa"];
  }

  /* ---- BLAKE3 (pure JS, unkeyed) — needed for Pages asset hashing ---- */
  var B3_IV = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  var B3_MSG_PERM = [2, 6, 3, 10, 7, 0, 4, 13, 1, 11, 12, 5, 9, 14, 15, 8];
  var B3_CHUNK_START = 1, B3_CHUNK_END = 2, B3_PARENT = 4, B3_ROOT = 8;

  function b3rotr(x, n) { return ((x >>> n) | (x << (32 - n))) >>> 0; }

  function b3g(s, a, b, c, d, mx, my) {
    s[a] = (s[a] + s[b] + mx) >>> 0; s[d] = b3rotr(s[d] ^ s[a], 16);
    s[c] = (s[c] + s[d]) >>> 0; s[b] = b3rotr(s[b] ^ s[c], 12);
    s[a] = (s[a] + s[b] + my) >>> 0; s[d] = b3rotr(s[d] ^ s[a], 8);
    s[c] = (s[c] + s[d]) >>> 0; s[b] = b3rotr(s[b] ^ s[c], 7);
  }

  function b3round(s, m) {
    b3g(s, 0, 4, 8, 12, m[0], m[1]); b3g(s, 1, 5, 9, 13, m[2], m[3]);
    b3g(s, 2, 6, 10, 14, m[4], m[5]); b3g(s, 3, 7, 11, 15, m[6], m[7]);
    b3g(s, 0, 5, 10, 15, m[8], m[9]); b3g(s, 1, 6, 11, 12, m[10], m[11]);
    b3g(s, 2, 7, 8, 13, m[12], m[13]); b3g(s, 3, 4, 9, 14, m[14], m[15]);
  }

  function b3permute(m) {
    var out = new Array(16);
    for (var i = 0; i < 16; i++) out[i] = m[B3_MSG_PERM[i]];
    return out;
  }

  function b3compress(cv, blockWords, counter, blockLen, flags) {
    var s = [cv[0], cv[1], cv[2], cv[3], cv[4], cv[5], cv[6], cv[7],
      B3_IV[0], B3_IV[1], B3_IV[2], B3_IV[3],
      counter >>> 0, Math.floor(counter / 4294967296) >>> 0, blockLen >>> 0, flags >>> 0];
    var m = blockWords.slice(0, 16);
    for (var r = 0; r < 7; r++) { b3round(s, m); if (r < 6) m = b3permute(m); }
    var out = new Array(16);
    for (var i = 0; i < 8; i++) { out[i] = (s[i] ^ s[i + 8]) >>> 0; out[i + 8] = (s[i + 8] ^ cv[i]) >>> 0; }
    return out;
  }

  function b3wordsFromBlock(bytes) {
    var w = new Array(16);
    var i;
    for (i = 0; i < 16; i++) w[i] = 0;
    for (i = 0; i < bytes.length; i++) w[i >> 2] |= bytes[i] << ((i & 3) * 8);
    for (i = 0; i < 16; i++) w[i] = w[i] >>> 0;
    return w;
  }

  function b3chunkOutput(chunk, counter) {
    var cv = B3_IV.slice();
    var blocks = Math.max(1, Math.ceil(chunk.length / 64));
    var out = null;
    for (var b = 0; b < blocks; b++) {
      var start = b * 64;
      var len = chunk.length === 0 ? 0 : Math.min(64, chunk.length - start);
      var words = b3wordsFromBlock(chunk.subarray(start, start + len));
      var flags = 0;
      if (b === 0) flags |= B3_CHUNK_START;
      if (b === blocks - 1) flags |= B3_CHUNK_END;
      if (b === blocks - 1) {
        out = { cv: cv, blockWords: words, counter: counter, blockLen: len, flags: flags };
      } else {
        cv = b3compress(cv, words, counter, len, flags).slice(0, 8);
      }
    }
    return out;
  }

  function b3outputCV(out) {
    return b3compress(out.cv, out.blockWords, out.counter, out.blockLen, out.flags).slice(0, 8);
  }

  function b3parentOutput(leftCV, rightCV) {
    return { cv: B3_IV.slice(), blockWords: leftCV.concat(rightCV), counter: 0, blockLen: 64, flags: B3_PARENT };
  }

  function b3rootHex(out) {
    var res = b3compress(out.cv, out.blockWords, out.counter, out.blockLen, out.flags | B3_ROOT);
    var hex = "";
    for (var i = 0; i < 8; i++) {
      var w = res[i] >>> 0;
      for (var k = 0; k < 4; k++) {
        var byte = (w >>> (k * 8)) & 0xff;
        hex += (byte < 16 ? "0" : "") + byte.toString(16);
      }
    }
    return hex;
  }

  function blake3Hex(bytes) {
    if (bytes.length <= 1024) return b3rootHex(b3chunkOutput(bytes, 0));
    var chunks = [];
    for (var s = 0; s < bytes.length; s += 1024) {
      chunks.push(bytes.subarray(s, Math.min(s + 1024, bytes.length)));
    }
    var stack = [];
    for (var i = 0; i < chunks.length - 1; i++) {
      var cv = b3outputCV(b3chunkOutput(chunks[i], i));
      var total = i + 1;
      while (total % 2 === 0) {
        var left = stack.pop();
        cv = b3outputCV(b3parentOutput(left, cv));
        total /= 2;
      }
      stack.push(cv);
    }
    var out = b3chunkOutput(chunks[chunks.length - 1], chunks.length - 1);
    while (stack.length) {
      out = b3parentOutput(stack.pop(), b3outputCV(out));
    }
    return b3rootHex(out);
  }

  // Cloudflare/Wrangler Pages asset hash for an .html file.
  function cfHashForHtml(html) {
    var payload = new TextEncoder().encode(utf8ToBase64(html) + "html");
    return blake3Hex(payload).slice(0, 32);
  }

  function cfProjectUrl(name) {
    return "https://" + name + ".pages.dev";
  }

  function validateCfInputs(values, lang) {
    var msg = cfT(lang);
    var token = String(values.token || "").trim();
    if (!token) throw new Error(msg.tokenMissing);

    var accountId = String(values.accountId || "").trim().toLowerCase();
    if (accountId && !/^[a-f0-9]{32}$/.test(accountId)) throw new Error(msg.accountBad);

    var count = Number(values.count);
    if (!Number.isInteger(count) || count < 1 || count > MAX_CF_PAGES) throw new Error(msg.countBad);

    var prefix = String(values.prefix || "").trim().toLowerCase();
    if (!/^[a-z]([a-z0-9-]*[a-z0-9])?$/.test(prefix) || prefix.length > 50) throw new Error(msg.prefixBad);

    var branch = String(values.branch || "").trim();
    if (!branch || /\s/.test(branch)) throw new Error(msg.branchBad);

    var mystnodesKey = String(values.mystnodesKey || "").trim();
    if (mystnodesKey && mystnodesKey.length < 8) throw new Error(msg.mystnodesBad);

    return {
      token: token,
      accountId: accountId || null,
      count: count,
      prefix: prefix,
      branch: branch,
      customText: String(values.customText || "").trim(),
      deploy: values.deploy !== false,
      mystnodesKey: mystnodesKey,
      activate: values.activate !== false
    };
  }

  // Same-origin proxy (Pages Function /api/cf-proxy) so the Maker works
  // when hosted on Cloudflare Pages itself, regardless of browser CORS
  // against api.cloudflare.com. Returns {status, data} when the proxy
  // answered with a Cloudflare-shaped JSON body, otherwise null (static
  // hosting without Functions, e.g. GitHub Pages/local preview) and the
  // caller falls back to calling api.cloudflare.com directly.
  async function cfFetchViaProxy(auth, method, path, body) {
    var headers = { "x-cf-auth": auth, "x-cf-path": path, "x-cf-method": method };
    var payload = null;
    if (body instanceof FormData) {
      payload = body; // browser sets the multipart content-type
    } else if (body !== undefined && body !== null) {
      headers["Content-Type"] = "application/json";
      payload = JSON.stringify(body);
    }
    var res = await fetch("/api/cf-proxy", { method: "POST", headers: headers, body: payload });
    var text = await res.text();
    var data = null;
    try { data = JSON.parse(text); } catch (e) { data = null; }
    if (data && typeof data.success === "boolean") {
      return { status: res.status, data: data };
    }
    return null;
  }

  async function cfApiRaw(auth, method, path, body, opts) {
    opts = opts || {};
    var lang = opts.lang || "fa";
    var isForm = body instanceof FormData;

    var result = null;
    try {
      result = await cfFetchViaProxy(auth, method, path, body);
    } catch (e) {
      result = null; // proxy unreachable (static hosting) -> direct call below
    }

    if (!result) {
      var headers = { "Authorization": "Bearer " + auth };
      var payload = body;
      if (!isForm && body !== undefined && body !== null) {
        headers["Content-Type"] = "application/json";
        payload = JSON.stringify(body);
      }
      var res;
      try {
        res = await fetch("https://api.cloudflare.com/client/v4" + path, {
          method: method, headers: headers, body: payload
        });
      } catch (e) {
        var netErr = new Error(cfT(lang).networkFail);
        netErr.network = true;
        throw netErr;
      }
      var directData = null;
      try { directData = await res.json(); } catch (e) { directData = null; }
      result = { status: res.status, data: directData };
    }

    var data = result.data;
    if (!data || data.success === false) {
      var e0 = data && data.errors && data.errors[0];
      var err = new Error(e0 ? (e0.message + " (code " + e0.code + ")") : ("HTTP " + result.status));
      err.status = result.status;
      err.cfCode = e0 ? e0.code : undefined;
      throw err;
    }
    return data;
  }

  async function cfApi(auth, method, path, body, opts) {
    var data = await cfApiRaw(auth, method, path, body, opts);
    return data.result;
  }

  async function cfVerifyToken(token, lang) {
    try {
      var r = await cfApi(token, "GET", "/user/tokens/verify", null, { lang: lang });
      if (!r || r.status !== "active") throw new Error(cfT(lang).tokenInvalid);
      return r;
    } catch (e) {
      if (e.status === 401) throw new Error(cfT(lang).tokenInvalid);
      throw e;
    }
  }

  async function cfResolveAccount(token, accountId, lang, log) {
    var msg = cfT(lang);
    if (accountId) { log(msg.accountGiven + accountId); return accountId; }
    var accounts = await cfApi(token, "GET", "/accounts?per_page=50", null, { lang: lang });
    if (!accounts || !accounts.length) throw new Error(msg.accountNotFound);
    var acc = accounts[0];
    log(msg.accountAuto + acc.name + " (" + acc.id + ")");
    if (accounts.length > 1) {
      log(msg.accountMulti + accounts.slice(1).map(function (a) { return a.name + " (" + a.id + ")"; }).join(lang === "fa" ? "، " : ", "));
    }
    return acc.id;
  }

  async function cfListProjectNames(token, accountId, lang) {
    var names = new Set();
    var page = 1, totalPages = 1;
    while (page <= totalPages) {
      var data = await cfApiRaw(token, "GET",
        "/accounts/" + accountId + "/pages/projects?per_page=100&page=" + page, null, { lang: lang });
      (data.result || []).forEach(function (p) { if (p && p.name) names.add(p.name); });
      totalPages = (data.result_info && data.result_info.total_pages) || 1;
      page++;
    }
    return names;
  }

  async function cfDeployIndex(token, accountId, projectName, html, branch, lang, log) {
    var msg = cfT(lang);
    var b64 = utf8ToBase64(html);
    var hash = cfHashForHtml(html);
    var upPath = "/accounts/" + accountId + "/pages/projects/" + projectName + "/upload-token";
    var ut;
    try {
      ut = await cfApi(token, "GET", upPath, null, { lang: lang });
    } catch (e) {
      if (e.status === 400 || e.status === 404 || e.status === 405) {
        ut = await cfApi(token, "POST", upPath, null, { lang: lang });
      } else { throw e; }
    }
    var jwt = ut.jwt;
    await cfApi(jwt, "POST", "/pages/assets/upload", [{
      key: hash, value: b64,
      metadata: { contentType: "text/html; charset=utf-8" },
      base64: true
    }], { lang: lang });
    try {
      await cfApi(jwt, "POST", "/pages/assets/upsert-hashes", { hashes: [hash] }, { lang: lang });
    } catch (e) {
      log(msg.upsertWarn + e.message);
    }
    var fd = new FormData();
    fd.append("branch", branch);
    fd.append("manifest", JSON.stringify({ "/index.html": hash }));
    fd.append("commit_dirty", "true");
    fd.append("commit_message", "Deploy via MyST-Railway Page Maker");
    return cfApi(token, "POST",
      "/accounts/" + accountId + "/pages/projects/" + projectName + "/deployments", fd, { lang: lang });
  }

  async function createCfPages(input, lang, log) {
    var msg = cfT(lang);
    await cfVerifyToken(input.token, lang);
    log(msg.verifyOk);

    var accountId = await cfResolveAccount(input.token, input.accountId, lang, log);
    var existing = await cfListProjectNames(input.token, accountId, lang);
    log(msg.projectsFound + existing.size);

    var results = [];
    for (var i = 1; i <= input.count; i++) {
      var name = input.prefix + "-" + i;
      var entry = { name: name, url: cfProjectUrl(name), created: false, exists: false, deployError: null, error: null, html: null };
      var stage = "create";
      try {
        if (existing.has(name)) {
          entry.exists = true;
          log(msg.projectExists + name);
        } else {
          log(msg.creating + name + " …");
          await cfApi(input.token, "POST", "/accounts/" + accountId + "/pages/projects",
            { name: name, production_branch: input.branch }, { lang: lang });
          entry.created = true;
          log(msg.created + name + " → " + entry.url);
        }
        if (input.deploy) {
          stage = "deploy";
          var html = input.activate
            ? buildActivationHtml({ lang: lang, index: i, total: input.count, slotName: name })
            : buildPageHtml({ lang: lang, index: i, total: input.count, prefix: name, customText: input.customText });
          entry.html = html;
          log(msg.deploying + name + " …");
          var dep = await cfDeployIndex(input.token, accountId, name, html, input.branch, lang, log);
          log(msg.deployed + name + " → " + (dep && dep.url ? dep.url : entry.url));
        }
      } catch (e) {
        console.error(e);
        if (stage === "deploy") {
          entry.deployError = e.message;
          log(msg.deployFailed + name + " — " + e.message);
        } else {
          entry.error = e.message;
          log(msg.createFailed + name + " — " + e.message);
        }
      }
      results.push(entry);
    }
    if (input.activate) {
      log(msg.activateStart);
      if (input.mystnodesKey) {
        var masked = "****" + input.mystnodesKey.slice(-4);
        results.forEach(function (r) {
          if (r.created || r.exists) {
            log(msg.slotReady + r.name + " → MYSTNODES_API_KEY=" + masked + " (" + msg.envHintLog + ")");
          }
        });
      } else {
        log(msg.noKeyWarn);
      }
    }
    log(msg.done);
    return { accountId: accountId, results: results };
  }

  function initModeTabs() {
    var saved = null;
    try { saved = localStorage.getItem("myst-maker-mode"); } catch (e) { /* ignore */ }
    function setMode(mode) {
      if (mode !== "netlify" && mode !== "cloudflare" && mode !== "github") mode = "netlify";
      document.body.dataset.makerMode = mode;
      document.querySelectorAll("[data-mode-panel]").forEach(function (p) {
        p.hidden = p.getAttribute("data-mode-panel") !== mode;
      });
      document.querySelectorAll(".mode-btn").forEach(function (b) {
        b.setAttribute("aria-pressed", b.dataset.mode === mode ? "true" : "false");
      });
      try { localStorage.setItem("myst-maker-mode", mode); } catch (e) { /* ignore */ }
    }
    document.querySelectorAll(".mode-btn").forEach(function (b) {
      b.addEventListener("click", function () { setMode(b.dataset.mode); });
    });
    setMode(saved || "netlify");
  }

  function initCfForm() {
    document.querySelectorAll(".cf-form").forEach(function (form) {
      var root = form.closest("[data-lang-block]") || document;
      var logEl = root.querySelector(".cf-log");
      var resultsEl = root.querySelector(".cf-results");
      var submitBtn = form.querySelector(".cf-submit");
      var tokenEl = form.querySelector(".cf-token");
      var showToggle = form.querySelector(".cf-show-token");
      var mystEl = form.querySelector(".cf-mystnodes");
      var showMystToggle = form.querySelector(".cf-show-mystnodes");

      function log(line) {
        if (!logEl) return;
        logEl.textContent += (logEl.textContent.endsWith("\n") || logEl.textContent === "" ? "" : "\n") + line + "\n";
        logEl.scrollTop = logEl.scrollHeight;
      }

      if (showToggle && tokenEl) {
        showToggle.addEventListener("change", function () {
          tokenEl.type = showToggle.checked ? "text" : "password";
        });
      }
      if (showMystToggle && mystEl) {
        showMystToggle.addEventListener("change", function () {
          mystEl.type = showMystToggle.checked ? "text" : "password";
        });
      }

      form.addEventListener("submit", async function (ev) {
        ev.preventDefault();
        var lang = document.body.dataset.lang === "en" ? "en" : "fa";
        var msg = cfT(lang);
        if (resultsEl) resultsEl.innerHTML = "";
        if (logEl) logEl.textContent = "";
        if (submitBtn) submitBtn.disabled = true;

        var input;
        try {
          var deployEl = form.querySelector(".cf-deploy");
          input = validateCfInputs({
            token: tokenEl ? tokenEl.value : "",
            accountId: (form.querySelector(".cf-account") || {}).value || "",
            count: (form.querySelector(".cf-count") || {}).value || "",
            prefix: (form.querySelector(".cf-prefix") || {}).value || "",
            branch: (form.querySelector(".cf-branch") || {}).value || "",
            customText: (form.querySelector(".cf-text") || {}).value || "",
            deploy: deployEl ? deployEl.checked : true,
            mystnodesKey: (form.querySelector(".cf-mystnodes") || {}).value || "",
            activate: form.querySelector(".cf-activate") ? form.querySelector(".cf-activate").checked : true
          }, lang);
        } catch (err) {
          log(msg.failed + err.message);
          if (submitBtn) submitBtn.disabled = false;
          return;
        }

        log(msg.start);
        try {
          var out = await createCfPages(input, lang, log);
          if (resultsEl) {
            out.results.forEach(function (r) {
              if (r.error && !r.created && !r.exists) return;
              var a = document.createElement("a");
              a.href = r.url; a.target = "_blank"; a.rel = "noopener";
              a.textContent = r.url;
              resultsEl.appendChild(a);
              if (r.deployError && r.html) {
                var dl = document.createElement("a");
                dl.href = URL.createObjectURL(new Blob([r.html], { type: "text/html" }));
                dl.download = "index.html";
                dl.textContent = msg.downloadHint + " (" + r.name + ")";
                resultsEl.appendChild(dl);
              }
              if (input.activate) {
                var kit = document.createElement("a");
                kit.href = URL.createObjectURL(new Blob([buildSlotCompose(r.name)], { type: "text/yaml" }));
                kit.download = "docker-compose." + r.name + ".yml";
                kit.textContent = msg.kitDownload + " (" + r.name + ")";
                resultsEl.appendChild(kit);
              }
            });
            if (input.mystnodesKey) {
              // Local-only download: the key is never deployed into any page.
              var envText = [
                "# MyST-Railway Page Maker - MystNodes activation env (KEEP PRIVATE)",
                "# Set MYSTNODES_API_KEY on EACH node (Railway Variables or VPS .env),",
                "# then redeploy/start: the node connects to MystNodes by itself,",
                "# auto-claims, and starts its earning services automatically.",
                "# Slots created: " + out.results.map(function (r) { return r.name; }).join(", "),
                "MYSTNODES_API_KEY=" + input.mystnodesKey,
                "MYST_ACTIVE_SERVICES=scraping,data_transfer,monitoring",
                ""
              ].join("\n");
              var envA = document.createElement("a");
              envA.href = URL.createObjectURL(new Blob([envText], { type: "text/plain" }));
              envA.download = "mystnodes-activation.env";
              envA.textContent = msg.envDownload;
              resultsEl.appendChild(envA);
            }
          }
        } catch (err) {
          console.error(err);
          log(msg.failed + err.message);
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    });
  }

  /* ================= Netlify mode =================
   *
   * Creates Netlify sites with a personal access token and deploys a
   * generated index.html via the digest flow:
   *   GET /api/v1/user (verify) → GET /api/v1/sites (existing)
   *   → POST /api/v1/sites {name} → POST .../deploys {files:{"/index.html":sha1}}
   *   → PUT /api/v1/deploys/{id}/files/index.html (when required)
   * Calls go through the same-origin /api/netlify-proxy Function when
   * hosted on Cloudflare Pages/Netlify, and directly to
   * api.netlify.com otherwise (e.g. GitHub Pages). Token in-memory only.
   */

  var MAX_NF_SITES = 100;

  var NF_TEXT = {
    fa: {
      start: "شروع ساخت در Netlify…",
      tokenMissing: "توکن Netlify را وارد کنید.",
      countBad: "تعداد باید عدد صحیح بین ۱ تا ۱۰۰ باشد.",
      prefixBad: "نام پایه باید با حرف کوچک شروع شود و فقط شامل حروف کوچک، عدد و خط تیره باشد (حداکثر ۵۰ کاراکتر).",
      mystnodesBad: "توکن MystNodes خیلی کوتاه است (حداقل ۸ کاراکتر).",
      userOk: "حساب Netlify پیدا شد: ",
      sitesFound: "سایت‌های موجود در اکانت: ",
      siteExists: "از قبل هست؛ روی همان دیپلوی می‌شود: ",
      creating: "در حال ساخت سایت ",
      created: "ساخته شد: ",
      deploying: "در حال دیپلوی index.html برای ",
      deployed: "دیپلوی شد: ",
      deployFailed: "سایت ساخته شد ولی دیپلوی خطا داد — ",
      createFailed: "ساخت سایت ناموفق بود — ",
      networkFail: "ارتباط با api.netlify.com برقرار نشد (ممکن است محدودیت CORS مرورگر باشد؛ صفحه‌ساز را روی Cloudflare Pages یا Netlify باز کنید تا پروکسی کار کند). جزئیات در کنسول (F12) است.",
      tokenInvalid: "توکن Netlify نامعتبر است یا منقضی شده؛ یک توکن جدید بسازید.",
      done: "تمام شد! 🎉",
      failed: "خطا: "
    },
    en: {
      start: "Creating on Netlify…",
      tokenMissing: "Enter your Netlify token.",
      countBad: "Count must be a whole number between 1 and 100.",
      prefixBad: "Base name must start with a lowercase letter and contain only lowercase letters, digits and hyphens (max 50 chars).",
      mystnodesBad: "MystNodes token is too short (minimum 8 characters).",
      userOk: "Netlify account found: ",
      sitesFound: "Existing sites in the account: ",
      siteExists: "Already exists; deploying to it: ",
      creating: "Creating site ",
      created: "Created: ",
      deploying: "Deploying index.html to ",
      deployed: "Deployed: ",
      deployFailed: "Site created but the deploy failed — ",
      createFailed: "Site creation failed — ",
      networkFail: "Could not reach api.netlify.com (likely a browser CORS limit; open the Maker on Cloudflare Pages or Netlify so the proxy applies). Details in the console (F12).",
      tokenInvalid: "Netlify token is invalid or expired; create a new one.",
      done: "Done! 🎉",
      failed: "Error: "
    }
  };

  function nfT(lang) {
    return NF_TEXT[lang === "en" ? "en" : "fa"];
  }

  async function sha1Hex(text) {
    var digest = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(String(text)));
    return Array.from(new Uint8Array(digest)).map(function (b) {
      return (b < 16 ? "0" : "") + b.toString(16);
    }).join("");
  }

  function validateNfInputs(values, lang) {
    var msg = nfT(lang);
    var token = String(values.token || "").trim();
    if (!token) throw new Error(msg.tokenMissing);

    var count = Number(values.count);
    if (!Number.isInteger(count) || count < 1 || count > MAX_NF_SITES) throw new Error(msg.countBad);

    var prefix = String(values.prefix || "").trim().toLowerCase();
    if (!/^[a-z]([a-z0-9-]*[a-z0-9])?$/.test(prefix) || prefix.length > 50) throw new Error(msg.prefixBad);

    var mystnodesKey = String(values.mystnodesKey || "").trim();
    if (mystnodesKey && mystnodesKey.length < 8) throw new Error(msg.mystnodesBad);

    return {
      token: token,
      count: count,
      prefix: prefix,
      customText: String(values.customText || "").trim(),
      deploy: values.deploy !== false,
      mystnodesKey: mystnodesKey,
      activate: values.activate !== false
    };
  }

  async function nfFetchViaProxy(auth, method, path, body, contentType) {
    var headers = { "x-nf-auth": auth, "x-nf-path": path, "x-nf-method": method };
    var payload = null;
    if (body !== undefined && body !== null) {
      payload = body; // string: JSON string or raw file contents
      headers["Content-Type"] = contentType || "application/json";
    }
    var res = await fetch("/api/netlify-proxy", { method: "POST", headers: headers, body: payload });
    var text = await res.text();
    var data = null;
    try { data = JSON.parse(text); } catch (e) { data = null; }
    if (data && typeof data === "object") {
      return { status: res.status, data: data };
    }
    return null; // static host answered HTML/empty -> caller falls back to direct
  }

  async function nfApiRaw(auth, method, path, body, opts) {
    opts = opts || {};
    var lang = opts.lang || "fa";

    var result = null;
    try {
      result = await nfFetchViaProxy(auth, method, path, body, opts.contentType);
    } catch (e) {
      result = null; // proxy unreachable (e.g. GitHub Pages) -> direct call below
    }

    if (!result) {
      var headers = { Authorization: "Bearer " + auth };
      if (body !== undefined && body !== null) {
        headers["Content-Type"] = opts.contentType || "application/json";
      }
      var res;
      try {
        res = await fetch("https://api.netlify.com" + path, {
          method: method, headers: headers,
          body: body === undefined ? null : body
        });
      } catch (e) {
        var netErr = new Error(nfT(lang).networkFail);
        netErr.network = true;
        throw netErr;
      }
      var directData = null;
      try { directData = await res.json(); } catch (e) { directData = null; }
      result = { status: res.status, data: directData };
    }

    if (result.status < 200 || result.status >= 300) {
      var d = result.data || {};
      var e0 = d.errors && d.errors[0];
      var err = new Error(d.message || (e0 && e0.message) || ("HTTP " + result.status));
      err.status = result.status;
      throw err;
    }
    return result.data;
  }

  async function nfListSites(token, lang) {
    var byName = new Map();
    var page = 1;
    for (;;) {
      var sites = await nfApiRaw(token, "GET", "/api/v1/sites?per_page=100&page=" + page, null, { lang: lang });
      if (!Array.isArray(sites) || sites.length === 0) break;
      sites.forEach(function (s) { if (s && s.name) byName.set(s.name, s); });
      if (sites.length < 100) break;
      page++;
    }
    return byName;
  }

  async function nfDeployIndex(token, siteId, html, lang) {
    var sha = await sha1Hex(html);
    var dep = await nfApiRaw(token, "POST", "/api/v1/sites/" + siteId + "/deploys",
      JSON.stringify({ files: { "/index.html": sha } }), { lang: lang });
    if (dep && Array.isArray(dep.required) && dep.required.indexOf(sha) !== -1) {
      await nfApiRaw(token, "PUT", "/api/v1/deploys/" + dep.id + "/files/index.html", html,
        { lang: lang, contentType: "application/octet-stream" });
    }
    // Best-effort poll until the deploy is ready.
    for (var k = 0; k < 5; k++) {
      try {
        var cur = await nfApiRaw(token, "GET", "/api/v1/deploys/" + dep.id, null, { lang: lang });
        if (cur && cur.state === "ready") break;
        if (cur && cur.state === "error") throw new Error("Netlify deploy state: error");
      } catch (e) {
        if (e && /deploy state/.test(e.message)) throw e;
        break;
      }
      await new Promise(function (resolve) { setTimeout(resolve, 2000); });
    }
    return dep;
  }

  async function createNfSites(input, lang, log) {
    var msg = nfT(lang);
    var cmsg = cfT(lang);

    var user;
    try {
      user = await nfApiRaw(input.token, "GET", "/api/v1/user", null, { lang: lang });
    } catch (e) {
      if (e.status === 401) throw new Error(msg.tokenInvalid);
      throw e;
    }
    log(msg.userOk + (user && (user.email || user.full_name || user.id) ? (user.email || user.full_name || user.id) : "?"));

    var existing = await nfListSites(input.token, lang);
    log(msg.sitesFound + existing.size);

    var results = [];
    for (var i = 1; i <= input.count; i++) {
      var name = input.prefix + "-" + i;
      var entry = { name: name, url: "https://" + name + ".netlify.app", siteId: null, created: false, exists: false, deployError: null, error: null, html: null };
      var stage = "create";
      try {
        var site = existing.get(name) || null;
        if (site) {
          entry.exists = true;
          entry.siteId = site.id;
          if (site.ssl_url || site.url) entry.url = site.ssl_url || site.url;
          log(msg.siteExists + name);
        } else {
          log(msg.creating + name + " …");
          site = await nfApiRaw(input.token, "POST", "/api/v1/sites", JSON.stringify({ name: name }), { lang: lang });
          entry.created = true;
          entry.siteId = site.id;
          if (site.ssl_url || site.url) entry.url = site.ssl_url || site.url;
          log(msg.created + name + " → " + entry.url);
        }
        if (input.deploy) {
          stage = "deploy";
          var html = input.activate
            ? buildActivationHtml({ lang: lang, index: i, total: input.count, slotName: name })
            : buildPageHtml({ lang: lang, index: i, total: input.count, prefix: name, customText: input.customText });
          entry.html = html;
          log(msg.deploying + name + " …");
          await nfDeployIndex(input.token, entry.siteId, html, lang);
          log(msg.deployed + name + " → " + entry.url);
        }
      } catch (e) {
        console.error(e);
        if (stage === "deploy") {
          entry.deployError = e.message;
          log(msg.deployFailed + name + " — " + e.message);
        } else {
          entry.error = e.message;
          log(msg.createFailed + name + " — " + e.message);
        }
      }
      results.push(entry);
    }

    if (input.activate) {
      log(cmsg.activateStart);
      if (input.mystnodesKey) {
        var masked = "****" + input.mystnodesKey.slice(-4);
        results.forEach(function (r) {
          if (r.created || r.exists) {
            log(cmsg.slotReady + r.name + " → MYSTNODES_API_KEY=" + masked + " (" + cmsg.envHintLog + ")");
          }
        });
      } else {
        log(cmsg.noKeyWarn);
      }
    }
    log(msg.done);
    return { results: results };
  }

  function initNfForm() {
    document.querySelectorAll(".nf-form").forEach(function (form) {
      var root = form.closest("[data-lang-block]") || document;
      var logEl = root.querySelector(".nf-log");
      var resultsEl = root.querySelector(".nf-results");
      var submitBtn = form.querySelector(".nf-submit");
      var tokenEl = form.querySelector(".nf-token");
      var showToggle = form.querySelector(".nf-show-token");
      var mystEl = form.querySelector(".nf-mystnodes");
      var showMystToggle = form.querySelector(".nf-show-mystnodes");

      function log(line) {
        if (!logEl) return;
        logEl.textContent += (logEl.textContent.endsWith("\n") || logEl.textContent === "" ? "" : "\n") + line + "\n";
        logEl.scrollTop = logEl.scrollHeight;
      }

      if (showToggle && tokenEl) {
        showToggle.addEventListener("change", function () {
          tokenEl.type = showToggle.checked ? "text" : "password";
        });
      }
      if (showMystToggle && mystEl) {
        showMystToggle.addEventListener("change", function () {
          mystEl.type = showMystToggle.checked ? "text" : "password";
        });
      }

      form.addEventListener("submit", async function (ev) {
        ev.preventDefault();
        var lang = document.body.dataset.lang === "en" ? "en" : "fa";
        var msg = nfT(lang);
        var cmsg = cfT(lang);
        if (resultsEl) resultsEl.innerHTML = "";
        if (logEl) logEl.textContent = "";
        if (submitBtn) submitBtn.disabled = true;

        var input;
        try {
          var deployEl = form.querySelector(".nf-deploy");
          input = validateNfInputs({
            token: tokenEl ? tokenEl.value : "",
            count: (form.querySelector(".nf-count") || {}).value || "",
            prefix: (form.querySelector(".nf-prefix") || {}).value || "",
            customText: (form.querySelector(".nf-text") || {}).value || "",
            deploy: deployEl ? deployEl.checked : true,
            mystnodesKey: mystEl ? mystEl.value : "",
            activate: form.querySelector(".nf-activate") ? form.querySelector(".nf-activate").checked : true
          }, lang);
        } catch (err) {
          log(msg.failed + err.message);
          if (submitBtn) submitBtn.disabled = false;
          return;
        }

        log(msg.start);
        try {
          var out = await createNfSites(input, lang, log);
          if (resultsEl) {
            out.results.forEach(function (r) {
              if (r.error && !r.created && !r.exists) return;
              var a = document.createElement("a");
              a.href = r.url; a.target = "_blank"; a.rel = "noopener";
              a.textContent = r.url;
              resultsEl.appendChild(a);
              if (r.deployError && r.html) {
                var dl = document.createElement("a");
                dl.href = URL.createObjectURL(new Blob([r.html], { type: "text/html" }));
                dl.download = "index.html";
                dl.textContent = cmsg.downloadHint + " (" + r.name + ")";
                resultsEl.appendChild(dl);
              }
              if (input.activate) {
                var kit = document.createElement("a");
                kit.href = URL.createObjectURL(new Blob([buildSlotCompose(r.name)], { type: "text/yaml" }));
                kit.download = "docker-compose." + r.name + ".yml";
                kit.textContent = cmsg.kitDownload + " (" + r.name + ")";
                resultsEl.appendChild(kit);
              }
            });
            if (input.mystnodesKey) {
              var envText = [
                "# MyST-Railway Page Maker - MystNodes activation env (KEEP PRIVATE)",
                "# Set MYSTNODES_API_KEY on EACH node (Railway Variables or VPS .env),",
                "# then redeploy/start: the node connects to MystNodes by itself,",
                "# auto-claims, and starts its earning services automatically.",
                "# Slots created: " + out.results.map(function (r) { return r.name; }).join(", "),
                "MYSTNODES_API_KEY=" + input.mystnodesKey,
                "MYST_ACTIVE_SERVICES=scraping,data_transfer,monitoring",
                ""
              ].join("\n");
              var envA = document.createElement("a");
              envA.href = URL.createObjectURL(new Blob([envText], { type: "text/plain" }));
              envA.download = "mystnodes-activation.env";
              envA.textContent = cmsg.envDownload;
              resultsEl.appendChild(envA);
            }
          }
        } catch (err) {
          console.error(err);
          log(msg.failed + err.message);
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    });
  }

  /* ---------------- DOM wiring (browser only) ---------------- */

  function init() {
    initModeTabs();
    initNfForm();
    initCfForm();
    document.querySelectorAll(".maker-form").forEach(function (form) {
      var root = form.closest("[data-lang-block]") || document;
      var logEl = root.querySelector(".maker-log");
      var resultsEl = root.querySelector(".maker-results");
      var submitBtn = form.querySelector(".maker-submit");

      function log(line) {
        if (!logEl) return;
        logEl.textContent += (logEl.textContent.endsWith("\n") || logEl.textContent === "" ? "" : "\n") + line + "\n";
        logEl.scrollTop = logEl.scrollHeight;
      }

      var showToggle = form.querySelector(".maker-show-token");
      var tokenEl = form.querySelector(".maker-token");
      if (showToggle && tokenEl) {
        showToggle.addEventListener("change", function () {
          tokenEl.type = showToggle.checked ? "text" : "password";
        });
      }

      form.addEventListener("submit", async function (ev) {
        ev.preventDefault();
        var lang = document.body.dataset.lang === "en" ? "en" : "fa";
        var msg = t(lang);
        if (resultsEl) resultsEl.innerHTML = "";
        if (logEl) logEl.textContent = "";
        if (submitBtn) submitBtn.disabled = true;

        var input;
        try {
          input = validateInputs({
            token: tokenEl ? tokenEl.value : "",
            repo: (form.querySelector(".maker-repo") || {}).value || "",
            branch: (form.querySelector(".maker-branch") || {}).value || "",
            count: (form.querySelector(".maker-count") || {}).value || "",
            prefix: (form.querySelector(".maker-prefix") || {}).value || "",
            customText: (form.querySelector(".maker-text") || {}).value || ""
          }, lang);
        } catch (err) {
          log(msg.failed + err.message);
          if (submitBtn) submitBtn.disabled = false;
          return;
        }

        log(msg.start);
        try {
          var result = await createPages(input, lang, log);
          if (resultsEl) {
            result.files.forEach(function (f) {
              var a = document.createElement("a");
              a.href = liveUrl(input, f);
              a.target = "_blank";
              a.rel = "noopener";
              a.textContent = liveUrl(input, f);
              resultsEl.appendChild(a);
            });
            var note = document.createElement("p");
            note.className = "hint";
            note.textContent = lang === "fa"
              ? "این لینک‌ها بعد از دیپلوی GitHub Pages (حدود یک دقیقه) فعال می‌شوند. کامیت: " + result.commitSha.slice(0, 7)
              : "These links go live after the GitHub Pages deploy (~1 minute). Commit: " + result.commitSha.slice(0, 7);
            resultsEl.appendChild(note);
          }
        } catch (err) {
          console.error(err);
          log(msg.failed + friendlyError(err, lang));
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    });
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }

  // Exported for the local syntax/unit check (node --check / require in CI).
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      buildPageHtml: buildPageHtml,
      escapeHtml: escapeHtml,
      utf8ToBase64: utf8ToBase64,
      parseRepo: parseRepo,
      validateInputs: validateInputs,
      liveUrl: liveUrl,
      GENERATED_DIR: GENERATED_DIR,
      MAX_PAGES: MAX_PAGES,
      blake3Hex: blake3Hex,
      cfHashForHtml: cfHashForHtml,
      validateCfInputs: validateCfInputs,
      cfProjectUrl: cfProjectUrl,
      buildActivationHtml: buildActivationHtml,
      buildSlotCompose: buildSlotCompose,
      cfApiRaw: cfApiRaw,
      sha1Hex: sha1Hex,
      validateNfInputs: validateNfInputs,
      nfApiRaw: nfApiRaw,
      MAX_CF_PAGES: MAX_CF_PAGES
    };
  }
})();
