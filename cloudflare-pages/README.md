# ☁️ MyST-Railway روی Cloudflare Pages — آموزش نصب

این پوشه یک **سایت استاتیک دوزبانه (فارسی/English)** است که «سایت همراه» پروژه‌ی MyST-Railway محسوب می‌شود: آموزش نصب Railway و VPS، توضیح حالت درآمد، و دکمه‌ی «وضعیت نود». دکمه‌ی سوییچ زبان بالای صفحه است و انتخاب شما ذخیره می‌شود.

```
cloudflare-pages/
├── index.html                  # صفحه‌ی اصلی (فارسی + English با دکمه‌ی سوییچ)
├── assets/
│   ├── style.css
│   └── app.js                  # سوییچ زبان + دکمه‌ی وضعیت نود
├── functions/api/status.js     # Pages Function: پروکسی وضعیت نود (/api/status)
├── _headers                    # هدرهای امنیتی و کش
└── README.md                   # همین آموزش
```

> ⚠️ **نکته‌ی خیلی مهم:** Cloudflare Pages فقط سایت استاتیک (و فانکشن‌های سبک) میزبانی می‌کند و **نود Mysterium روی آن اجرا نمی‌شود** — نه Docker دارد، نه پروسس طولانی‌مدت. نود همچنان روی **Railway** یا **VPS** می‌ماند؛ این سایت فقط صفحه‌ی راهنما/داشبورد شماست. آموزش نصب نود در [README اصلی](../README.md) است.

---

## 🇮🇷 فارسی — آموزش نصب قدم‌به‌قدم

### روش ۱: از داشبورد Cloudflare (پیشنهادی، بدون نصب هیچ‌چیز)

۱) یک حساب در [cloudflare.com](https://dash.cloudflare.com/sign-up) بسازید و وارد شوید.

۲) از منوی سمت چپ: **Workers & Pages** ← دکمه‌ی **Create application** ← تب **Pages** ← **Connect to Git**.

۳) ریپوی `parsacoiners/MyST-Railway` را انتخاب کنید و **Begin setup** را بزنید.

۴) تنظیمات بیلد را دقیقاً این‌طور بگذارید:

| فیلد | مقدار |
|---|---|
| Project name | هر نامی، مثلاً `myst-railway` |
| Production branch | `main` |
| Framework preset | **None** |
| Build command | *(خالی)* |
| Build output directory | `cloudflare-pages` |

> اگر در رابط کاربری شما فیلد **Root directory** هم بود: Root را بگذارید `cloudflare-pages` و Build output directory را `.` — نتیجه یکی است: خروجی نهایی باید محتویات پوشه‌ی `cloudflare-pages` باشد (شامل `index.html` و پوشه‌ی `functions`).

۵) **Save and Deploy** را بزنید. بعد از چند ثانیه سایت روی آدرسی مثل `https://myst-railway.pages.dev` بالا می‌آید. 🎉

۶) **(اختیاری — برای دکمه‌ی «وضعیت نود»)** در تنظیمات پروژه ← **Settings → Environment variables**، محیط **Production**، این متغیر را اضافه کنید:

```
MYST_NODE_URL=https://<your-app>.up.railway.app
```

به‌جای `<your-app>` آدرس Node UI نود خودتان روی Railway (یا IP سرور VPS) را بگذارید. نکته: تغییر متغیر محیطی روی دیپلوی‌های بعدی اثر دارد؛ بعد از ست کردن، یک **Redeploy** دستی بزنید (تب Deployments ← ⋯ ← Retry deployment). این آدرس عمومی نود است و **راز محسوب نمی‌شود**؛ با این حال اگر Node UI خودتان را عمومی نمی‌خواهید، این متغیر را ست نکنید و دکمه‌ی وضعیت را استفاده نکنید.

۷) **(اختیاری) دامنه‌ی شخصی:** تب **Custom domains** ← **Set up a custom domain** ← دامنه‌تان را وارد کنید و رکورد CNAME خواسته‌شده را در Cloudflare DNS بسازید.

### روش ۲: با CLI ‏(Wrangler) — برای وقتی فانکشن وضعیت لازم دارید

```bash
# از ریشه‌ی ریپو:
npm install -g wrangler        # یا هر بار با npx اجرا کنید
npx wrangler login             # یک بار؛ مرورگر باز می‌شود
npx wrangler pages deploy cloudflare-pages --project-name myst-railway
# یا فقط:  npx wrangler pages deploy      (خروجی از wrangler.toml ریشه‌ی ریپو خوانده می‌شود)
```

اولین بار پروژه ساخته می‌شود؛ دفعات بعد فقط آپلود می‌شود. برای آپدیت سایت کافی است همین دستور را دوباره بزنید. با این روش پوشه‌ی `functions/` (از جمله پروکسی `/api/cf-proxy` صفحه‌ساز) هم همراه سایت منتشر می‌شود و صفحه‌ساز روی `pages.dev` بدون مشکل CORS کار می‌کند.

### روش ۳: روی Netlify (جایگزین رایگان بدون کارت)

۱) در [app.netlify.com](https://app.netlify.com) با گیت‌هاب وارد شوید ← **Add new site → Import an existing project** ← همین ریپو (برنچ `main`).
۲) تنظیمات از `netlify.toml` ریشه‌ی ریپو خوانده می‌شود: Publish directory = `cloudflare-pages`، Functions directory = `netlify/functions`، Build command خالی ← **Deploy site**. توابع `/api/cf-proxy` و `/api/status` خودکار سرو می‌شوند.
۳) (اختیاری) متغیر `MYST_NODE_URL` را در Site settings → Environment variables ست کنید و Redeploy بزنید.

روش CLI از ریشه‌ی ریپو:

```bash
npx netlify link        # یا netlify login + انتخاب سایت
npx netlify deploy --prod --dir=cloudflare-pages --functions=netlify/functions
```

> آپلود drag-and-drop در داشبورد، Functions را شامل نمی‌شود؛ برای کار کردن پروکسی صفحه‌ساز از Git یا CLI دیپلوی کنید.

### 🔧 عیب‌یابی

- **صفحه 404 می‌دهد:** تقریباً همیشه مشکل Build output directory است — باید `cloudflare-pages` باشد تا `index.html` در ریشه‌ی خروجی قرار بگیرد.
- **دکمه‌ی «وضعیت نود» خطای پیدا نشدن `/api/status` می‌دهد:** یعنی تابع Pages در خروجی نیست. یا با روش Git دیپلوی کنید (پوشه‌ی `functions` داخل `cloudflare-pages` باشد)، یا با Wrangler دیپلوی کنید. آپلود دستی مستقیم (Direct Upload از داخل داشبورد) ممکن است `functions` را نادیده بگیرد.
- **وضعیت «ست نشده» برمی‌گردد:** متغیر `MYST_NODE_URL` ست نشده یا روی محیط دیگری (Preview به‌جای Production) ست شده — بعد از اصلاح، Redeploy کنید.
- **وضعیت خطای اتصال می‌دهد:** نود آفلاین است، یا آدرس اشتباه است، یا Node UI روی آن آدرس بالا نیست. آدرس را مستقیم در مرورگر باز کنید؛ اگر خودش باز نشد، مشکل از نود است نه از این سایت.
- **صفحه‌ساز روی pages.dev خطای شبکه می‌دهد:** یعنی تابع `/api/cf-proxy` در دیپلوی نیست (آپلود استاتیک دستی). با روش Git یا Wrangler دیپلوی کنید تا `functions/` هم منتشر شود؛ در این حالت درخواست‌ها هم‌مبدأ پروکسی می‌شوند و CORS مطرح نیست.

---

## 🇬🇧 English — install guide (short version)

This folder is a bilingual (FA/EN) static companion site for MyST-Railway: install guides, income-mode notes, and a node-status button. **Cloudflare Pages hosts static sites only — the Mysterium node itself does not run there**; the node stays on Railway or a VPS (see the [main README](../README.md)).

**Dashboard (recommended):**
1. [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages → Create application → Pages → Connect to Git** → select `parsacoiners/MyST-Railway`.
2. Build settings: **Framework preset = None**, **Build command** empty, **Build output directory = `cloudflare-pages`** → **Save and Deploy**.
3. Optional: **Settings → Environment variables** (Production) → `MYST_NODE_URL=https://<your-app>.up.railway.app` → redeploy. This powers the status button.

**CLI alternative:**

```bash
npx wrangler login
npx wrangler pages deploy cloudflare-pages --project-name myst-railway
```

Troubleshooting: a 404 page usually means the build output directory is wrong (must be `cloudflare-pages`); a missing `/api/status` endpoint means the `functions/` folder was not included in the deployment (use Git or Wrangler deploy, not plain dashboard upload).
