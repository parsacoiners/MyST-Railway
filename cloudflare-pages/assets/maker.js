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

  /* ---------------- DOM wiring (browser only) ---------------- */

  function init() {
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
      MAX_PAGES: MAX_PAGES
    };
  }
})();
