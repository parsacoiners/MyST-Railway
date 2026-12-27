# MyST-Railway 🚀

<p align="center">
  <a href="https://railway.com/new/template?template=https://github.com/parsacoiners/MyST-Railway">
    <img src="https://railway.com/button.svg" alt="Deploy on Railway" height="36">
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Mysterium-dVPN-6C47FF?style=for-the-badge" alt="Mysterium">
  <img src="https://img.shields.io/badge/Railway-Deploy-0B0D0E?style=for-the-badge&amp;logo=railway" alt="Railway">
  <img src="https://img.shields.io/badge/Docker-Container-2496ED?style=for-the-badge&amp;logo=docker" alt="Docker">
  <img src="https://img.shields.io/badge/License-MIT-2EA043?style=for-the-badge" alt="MIT">
  <img src="https://img.shields.io/github/actions/workflow/status/parsacoiners/MyST-Railway/ci.yml?branch=main&amp;style=for-the-badge&amp;label=CI" alt="CI">
</p>

استقرار نود [Mysterium Network](https://mysterium.network) (dVPN) روی [Railway](https://railway.com) به‌صورت یک‌کلیکی — به‌همراه نسخه‌ی VPS برای نود درآمدزای واقعی، اسکریپت‌های مدیریت و مستندات دوزبانه.

> **English:** One-click Railway template for a Mysterium Network node (Node UI / Tequila API), plus a Docker Compose setup for a real WireGuard node on a VPS, with backup/status/update scripts.

<p align="center">
  <a href="#fa"><img src="https://img.shields.io/badge/%F0%9F%87%AE%F0%9F%87%B7%20%D9%81%D8%A7%D8%B1%D8%B3%DB%8C-6C47FF?style=for-the-badge" alt="فارسی"></a>
  <a href="#en"><img src="https://img.shields.io/badge/%F0%9F%87%AC%F0%9F%87%A7%20English-0B0D0E?style=for-the-badge" alt="English"></a>
</p>

**🌐 زبان / Language:** [🇮🇷 فارسی](#fa) · [🇬🇧 English](#en)

---

## 🤖 TL;DR

| کاری که می‌خواهی | راه‌حل |
|---|---|
| سریع Node UI نود را روی Railway بالا بیاورم | دکمه‌ی **Deploy on Railway** + Volume |
| نود واقعی VPN بسازم و درآمد بگیرم | `docker-compose.yml` روی VPS |
| سایت راهنما + وضعیت نود را روی Cloudflare Pages بگذارم | پوشه‌ی [`cloudflare-pages/`](cloudflare-pages/) (بخش ☁️ پایین) |
| با توکن API چند صفحه در کلادفلر (یا گیت‌هاب) بسازم | صفحه‌ی مخصوص [`cloudflare-pages/maker.html`](cloudflare-pages/maker.html) (بخش 📄 پایین) |
| سایت را روی Netlify (رایگان، بدون کارت) بالا بیاورم | `netlify.toml` آماده + بخش 🟢 در README |
| وضعیت نود را از CLI ببینم | `make status` |
| از identity نود بکاپ بگیرم | `make backup` |
| نود را آپدیت کنم | `make update` |

---

## 📦 فارسی

### ✨ امکانات

- 🚀 **استقرار یک‌کلیکی روی Railway** — با دکمه‌ی Deploy و بدون نیاز به نصب چیزی.
- 🌐 **Node UI روی دامنه‌ی عمومی** — رابط وب نود روی `https://<your-app>.up.railway.app`.
- 💰 **حالت درآمد روی Railway** — سرویس‌های پروکسی `scraping`/`data_transfer` (بدون نیاز به TUN) + ثبت خودکار نود روی MystNodescom با متغیر `MYSTNODES_API_KEY`.
- ☁️ **سایت همراه روی Cloudflare Pages** — صفحه‌ی دوزبانه‌ی راهنما/داشبورد (با دکمه‌ی سوییچ فارسی/English) در پوشه‌ی `cloudflare-pages/`؛ آموزش نصب کامل در [`cloudflare-pages/README.md`](cloudflare-pages/README.md).
- 📄 **صفحه‌ساز (کلادفلر/گیت‌هاب)** — صفحه‌ی مخصوصی که با توکن API شما و تعداد دلخواه، صفحات می‌سازد: مستقیم در Cloudflare Pages یا در ریپو برای GitHub Pages ([`maker.html`](cloudflare-pages/maker.html)).
- 💾 **ماندگاری identity** — هویت و keystore نود روی Volume ذخیره می‌شود و با redeploy گم نمی‌شود.
- 🐧 **نسخه‌ی VPS کامل** — `docker-compose.yml` با `NET_ADMIN` و host networking برای سرویس WireGuard واقعی.
- 📱 **درآمد با گوشی اندرویدی (سریع‌ترین شروع)** — اپ رسمی MystNodes (Google Play یا APK رسمی)؛ راهنمای قدم‌به‌قدم در [`ANDROID-EARN.md`](ANDROID-EARN.md).
- 🛠️ **اسکریپت‌های مدیریت** — `status` (وضعیت از Tequila API)، `backup` (بکاپ identity)، `update` (آپدیت ایمیج).
- ⚙️ **Makefile** — دستورات سریع `up / down / logs / status / backup / update / validate`.
- ✅ **CI** — اعتبارسنجی `railway.json`، سینتکس shell و build ایمیج در GitHub Actions.
- 📖 **مستندات دوزبانه** و لایسنس MIT.

### ⚠️ محدودیت مهم Railway (اول این را بخوانید)

نود واقعی Mysterium برای ساخت سرویس VPN به‌صورت واقعی (WireGuard) به این دو چیز نیاز دارد:

- `CAP_NET_ADMIN` — برای ساخت interface تونل WireGuard
- `--net host` — برای تشخیص درست IP عمومی و انتشار پورت‌های سرویس

**Railway هیچ‌کدام را به کانتینر نمی‌دهد.** بنابراین:

| قابلیت | روی Railway | روی VPS (Compose) |
|---|:---:|:---:|
| Node UI و Tequila API (پورت ۴۴۴۹) | ✅ | ✅ |
| ساخت identity نود و ذخیره‌ی آن | ✅ | ✅ |
| سرویس‌های پروکسی درآمدزا (`scraping`، `data_transfer`) | ✅ | ✅ |
| سرویس VPN مشتری (WireGuard / `dvpn`) | ❌ | ✅ |
| claim روی MystNodes و تسویه‌ی درآمد | ✅ (با `MYSTNODES_API_KEY`) | ✅ |

نکته‌ی کلیدی: سرویس‌های `scraping` و `data_transfer` سرویس‌های **پروکسی B2B** هستند — فقط اتصال خروجی می‌گیرند و به TUN/`NET_ADMIN` نیاز ندارند؛ دقیقاً همان چیزی که Railway می‌تواند اجرا کند. برای همین حالت پیش‌فرض Railway همین دو سرویس (+`monitoring`) است. در مقابل سرویس VPN مشتری (`dvpn`/`wireguard`) به تونل و UDP ورودی نیاز دارد که Railway نمی‌دهد (شبکه‌ی عمومی Railway فقط HTTP/TCP-proxy است، نه UDP ورودی — [مستندات](https://docs.railway.com/networking/tcp-proxy)).

> 💰 **اما واقع‌بین باشید:** این یک درآمد **ریز و نامطمئن** است، نه درآمد اصلی. جزئیات و محدودیت‌ها در بخش «کسب درآمد روی Railway» پایین آمده است.

### 🗺️ معماری

```
        ┌───────────────────────── Railway / VPS ─────────────────────────┐
        │                                                                │
  dVPN  │   Node UI   :4449   ──────►   Tequila API   :4050              │
 clients ─►  (SPA + reverse proxy)        │                            │
        │                                 ├─ identities / keystore       │
        │                                 ├─ services (WireGuard)        │
        │                                 └─ sessions / earnings         │
        │                                          │                     │
        │                                 /var/lib/mysterium-node        │
        │                                 (Railway Volume / named vol)   │
        └────────────────────────────────────────────────────────────────┘
```

نود هویت/کیست را روی پوشه‌ی `/var/lib/mysterium-node` نگه می‌دارد. این پوشه باید روی یک Volume ماندگار mount شود؛ در غیر این صورت هویت نود با هر deploy از بین می‌رود.

### 🚀 استقرار روی Railway (Node UI / API)

**۱) دکمه‌ی یک‌کلیکی**
روی دکمه‌ی **Deploy on Railway** در بالا کلیک کنید. Railway همین ریپو را با Dockerfile شناخته‌شده می‌سازد.

**۲) ساخت Volume (اجباری)**
`deploy.requiredMountPath` روی `/var/lib/mysterium-node` تنظیم شده است، بنابراین Railway از شما می‌خواهد یک **Volume** بسازید و آن را روی همین مسیر mount کنید. اگر خودش نساخت، دستی از منوی پروژه یک Volume بسازید و mount path آن را بگذارید:

```
/var/lib/mysterium-node
```

**۳) دامنه‌ی عمومی و ورود به Node UI**
بعد از آن‌که سرویس **Active** شد، دامنه‌ی عمومی را از `Settings → Networking` بردارید و در مرورگر باز کنید. باید صفحه‌ی **Node UI** را ببینید (healthcheck هم مسیر `/` است). اولین ورود، تغییر رمز عبور **اجتباری** است — رمز قوی بگذارید. سپس آدرس پرداخت (ERC-20 یا Polygon) را در UI تنظیم کنید.

**۴) متغیرها**

| متغیر | کی ست می‌شود | توضیح |
|---|---|---|
| `PORT` | Railway (خودکار) | نود روی همین پورت Node UI را باز می‌کند (`--ui.port`). در حالت لوکال پیش‌فرض `4449` است |

نود از طریق پرچم‌های CLI و فایل `config.toml` کار می‌کند؛ تنظیمات بیشتر را از داخل Node UI انجام دهید.

### 🟢 استقرار روی Netlify (جایگزین رایگان کلادفلر، بدون کارت)

فایل تک‌فایل صفحه‌ساز را می‌توانید روی **Netlify** منتشر کنید (پلن رایگان Netlify کارت نمی‌خواهد) — همان یک `index.html` که همه‌چیز داخلش است، در **ریشه‌ی سایت** بالا می‌آید. فایل `netlify.toml` ریشه‌ی ریپو تنظیمات آماده را دارد: Publish directory = `maker-single-file` و Functions = `netlify/functions` که پروکسی‌های `/api/cf-proxy` و `/api/netlify-proxy` را دقیقاً مثل کلادفلر سرو می‌دهند؛ پس از همان صفحه‌ی Netlify با توکن Netlify (یا Cloudflare/GitHub) و تعداد دلخواه، سایت‌ها ساخته می‌شوند.

۱) در [app.netlify.com](https://app.netlify.com) با گیت‌هاب ثبت‌نام کنید ← **Add new site → Import an existing project** ← ریپوی `parsacoiners/MyST-Railway` (برنچ `main` بعد از merge شدن PR ها).
۲) Netlify خودش `netlify.toml` را می‌خواند؛ اگر دستی پرسید: Build command خالی، Publish directory = `maker-single-file`، Functions directory = `netlify/functions` ← **Deploy site**.
۳) (اختیاری) برای دکمه‌ی وضعیت نود: Site settings → Environment variables → `MYST_NODE_URL=https://<your-app>.up.railway.app` ← Redeploy.
۴) روش CLI از ریشه‌ی ریپو: `npx netlify deploy --prod --dir=maker-single-file --functions=netlify/functions` (بعد از `npx netlify link`).

> ⚠️ دیپلوی drag-and-drop داخل داشبورد، Functions را شامل نمی‌شود و پروکسی `/api/cf-proxy` کار نمی‌کند؛ برای صفحه‌ساز حتماً از Git یا CLI دیپلوی کنید. توجه: Netlify میزبان صفحه‌ساز و سایت‌هایی است که می‌سازد؛ درآمد از نودهایی می‌آید که مرحله‌ی MystNodes صفحه‌ساز برایشان فعال‌سازی آماده می‌کند و روی Railway/VPS اجرا می‌شوند — خودِ نود روی Netlify اجرا نمی‌شود (جدول جایگزین‌ها در ادامه).

### 🌐 جایگزین‌های کلادفلر برای اجرای نود (صادقانه)

| پلتفرم | شبیه کلادفلر؟ | کارت می‌خواهد؟ | نود ۲۴/۷؟ | توضیح |
|---|---|---|---|---|
| **Netlify / GitHub Pages** | بله (استاتیک + فانکشن) | نه (رایگان) | ❌ | فقط برای سایت/صفحه‌ساز؛ نود روش اجرا نمی‌شود |
| **Render** | بله (داشبورد PaaS) | برای پلن پولی | ⚠️ رایگان می‌خوابد و دیسک موقت دارد | با `render.yaml` آماده است (پلن Starter + دیسک) |
| **Fly.io** | بله (داشبورد PaaS) | بله | ✅ | با `fly.toml` آماده است؛ ماشین کوچک چند دلار در ماه |
| **Railway** | بله | پلن می‌خواهد | ✅ | مسیر اصلی این ریپو (`railway.json`) |
| **Oracle Cloud Always Free** | نه (VPS واقعی ARM) | فقط احراز هویت (بدون شارژ) | ✅ | بهترین مسیر رایگان واقعی برای VPN کامل؛ راهنما در بخش VPS پایین |
| **VPS (Hetzner و…) | نه (سرور خام) | بله | ✅ | ارزان‌ترین مسیر واقعی: `docker-compose.yml` + کیت صفحه‌ساز |

تنها استثنای رایگانِ واقعی برای اجرای ۲۴/۷ نود، **Oracle Cloud Always Free** است (کارت فقط برای احراز هویت و بدون هیچ شارژی — راهنما در بخش VPS پایین). بقیه‌ی پلتفرم‌های رایگان یا می‌خوابند، یا دیسک موقت دارند، یا نود رویشان اجرا نمی‌شود.

### 📄 صفحه‌ساز — ساخت چند صفحه با توکن API (کلادفلر یا گیت‌هاب)

داخل سایت یک **صفحه‌ی مخصوص صفحه‌ساز** هست: [`cloudflare-pages/maker.html`](cloudflare-pages/maker.html) — دو حالت دارد (پیش‌فرض: کلادفلر):

**☁️ حالت Cloudflare (مستقیم در کلادفلر):**
۱. از داشبورد کلادفلر ← My Profile ← API Tokens یک توکن سفارشی بسازید با مجوز حساب **Cloudflare Pages: Edit** (و برای پیدا شدن خودکار Account ID: **Account: Read**).
۲. توکن، **تعداد دلخواه** (۱ تا ۱۰۰) و نام پایه را در صفحه وارد کنید — توکن فقط در مرورگر شما می‌ماند و مستقیم برای `api.cloudflare.com` ارسال می‌شود.
۳. ابزار به‌ازای هر شماره یک پروژه‌ی Pages می‌سازد و فایل `index.html` را با Direct Upload دیپلوی می‌کند؛ آدرس هر صفحه `<name>.pages.dev` است. روی خودِ Cloudflare Pages درخواست‌های API از طریق Pages Function هم‌مبدأ (`/api/cf-proxy`) رد می‌شوند تا صفحه‌ساز روی `pages.dev` هم بدون مشکل CORS کار کند (روی GitHub Pages/پیش‌نمایش fallback مستقیم به API دارد).
۴. **مرحله‌ی دوم — فعال‌سازی خودکار با MystNodes:** توکن MystNodes را هم در فرم بگذارید؛ برای هر اسلات یک صفحه‌ی Activation دیپلوی و یک فایل env خصوصی (دانلود محلی، هرگز داخل صفحه‌ی عمومی) آماده می‌شود. روی هر نود (Railway/VPS) با ست کردن `MYSTNODES_API_KEY` و Redeploy، نود **خودش به MystNodes وصل می‌شود، خودکار claim می‌شود و سرویس‌ها را شروع می‌کند** — توجه: خودِ نود VPN روی Cloudflare اجرا نمی‌شود؛ Cloudflare فقط صفحه‌ی هر اسلات را میزبانی می‌کند. برای هر اسلات یک کیت آماده‌ی VPS (`docker-compose.<slot>.yml`) هم در صفحه‌ساز قابل دانلود است؛ کافی است توکن را در فایل `.env` کنارش بگذارید و `docker compose up -d` بزنید.

**🟢 حالت Netlify (مستقیم در Netlify):** یک Personal access token از `app.netlify.com/user/applications` بگیرید و در صفحه‌ساز با تعداد دلخواه وارد کنید؛ ابزار سایت‌ها را می‌سازد و `index.html` را با API روی آن‌ها دیپلوی می‌کند (آدرس `<name>.netlify.app`). روی Cloudflare Pages/Netlify درخواست‌ها از پروکسی هم‌مبدأ `/api/netlify-proxy` رد می‌شوند؛ روی GitHub Pages اتصال مستقیم به API تلاش می‌شود.

**📄 نسخه تک‌فایل (همه‌چیز داخل یک HTML):** فولدر `maker-single-file/` فقط یک `index.html` دارد که CSS و JS داخل خودش است — همان فایل را مستقیم در مرورگر باز کنید، یا کل فولدر را در Netlify Drop / Cloudflare Pages (Direct Upload) / GitHub Pages آپلود کنید؛ هیچ فایل دیگری لازم نیست. این فایل از نسخه‌ی اصلی با `python3 scripts/build-maker-single.py` ساخته می‌شود (راهنما: `maker-single-file/README.md`).

**🐙 حالت GitHub (در ریپو، برای GitHub Pages):** با توکن Fine-grained گیت‌هاب (فقط همین ریپو، Contents: Read and write) صفحات در پوشه‌ی `cloudflare-pages/generated/` در یک کامیت ساخته می‌شوند.

> ℹ️ انتشار روی GitHub Pages: ورک‌فلو‌ی `.github/workflows/pages.yml` فایل `maker-single-file/index.html` را در ریشه‌ی سایت (`/`) و صفحات ساخته‌شده با حالت GitHub را در `/generated/` از برنچ `main` دیپلوی می‌کند. (در تنظیمات Pages حالت «Deploy from a branch» فقط `/` و `/docs` هست و فولدر دلخواه مثل `maker-single-file` قابل انتخاب نیست؛ برای همین انتخاب فولدر در خودِ ورک‌فلو انجام شده است.) یک کپی از همین فایل با نام `index.html` در ریشه‌ی ریپو و یکی در `docs/` هم هست (هر سه با یک اسکریپت ساخته و در CI همگام نگه داشته می‌شوند)، پس حالت شاخه‌ی `/` یا `/docs` هم صفحه‌ساز را در ریشه‌ی سایت نشان می‌دهد. فعال‌سازی اولیه‌ی Pages باید **یک بار دستی** انجام شود: Settings → Pages → Build and deployment → Source: **GitHub Actions** (توکن خودکار ورک‌فلو اجازه‌ی ساخت سایت Pages را ندارد).

### 🐧 استقرار نود واقعی روی VPS (برای کسب درآمد)

نودی که واقعاً VPN می‌سازد باید روی یک VPS لینوکسی اجرا شود (Hetzner، Contabo، …). شرط‌ها: Docker، IP عمومی، و فایروالی که UDP/TCP را باز بگذارد.

```bash
git clone https://github.com/parsacoiners/MyST-Railway.git
cd MyST-Railway
cp .env.example .env      # اختیاری
make up
make status
```

بعد از چند ثانیه آدرس `http://<vps-ip>:4449` را باز کنید. هویت نود روی Volume به نام `myst-data` ذخیره می‌شود. نود را در [MMN](https://my.mysterium.network) claim کنید و آدرس پرداخت را در Node UI تنظیم کنید تا بونو بگیرید.

> 💡 برای آپدیت خودکار ایمیج، `docker-compose.override.yml.example` را به `docker-compose.override.yml` تغییر نام دهید (Watchtower).

### 🆓 VPS رایگان واقعی: Oracle Cloud Always Free (بدون پرداخت ماهانه)

اگر VPS می‌خواهید ولی پول ماهانه نمی‌دهید، بهترین گزینه‌ی واقعی **Oracle Cloud Free Tier** است: یک VPS لینوکسی واقعی (ARM) که همیشه روشن است، IP عمومی و UDP ورودی دارد — دقیقاً چیزی که نود VPN لازم دارد و Netlify/Cloudflare/Render رایگان نمی‌دهند.

- **کارت:** هنگام ثبت‌نام از بیشتر کاربرها کارت ویزا/مستر (یا دبیت‌کارتی که مثل کردیت کار کند؛ کارت prepaid/virtual/PIN قبول نیست) فقط برای احراز هویت می‌خواهد؛ یک hold موقت چندروزه می‌گذارد و برمی‌گردد و برای منابع رایگان **هیچ شارژی نمی‌شود**. تا وقتی اکانت را به Pay As You Go ارتقا ندهید هزینه‌ای نیست. (فقط یک اکانت رایگان برای هر نفر مجاز است.)
- منابع رایگان فقط در **Home Region** انتخابی هنگام ثبت‌نام ساخته می‌شوند و آن region قابل تغییر نیست؛ نزدیک‌ترین‌ها به اروپا: Frankfurt و Amsterdam.

قدم‌ها:

۱) در [oracle.com/cloud/free](https://www.oracle.com/cloud/free/) ثبت‌نام کنید (Home Region را نزدیک انتخاب کنید) و وارد Console شوید.
۲) مسیر **Compute ← Instances ← Create instance**: شکل **Ampere A1 (ARM)** با مجموع حداکثر **2 OCPU و 12GB RAM** برای همه‌ی instanceهای A1 (سهم رایگان فعلی)، ایمیج **Ubuntu 24.04 ARM64**، اختصاص IP عمومی، و کلید SSH خودتان. اگر خطای «Out of host capacity» دیدید، چند ساعت دیگر دوباره تلاش کنید (ظرفیت رایگان گاهی پر است).
۳) در **Networking ← VCN ← Security List** ورودی‌های زیر را باز کنید: ‏`TCP 22` (SSH، فقط از IP خودتان)، ‏`TCP 4449` (Node UI، فقط از IP خودتان)، ‏`UDP 51820` (WireGuard).
۴) با SSH وارد شوید (`ssh ubuntu@<ip>`)، داکر را نصب و نود را اجرا کنید:

```bash
curl -fsSL https://get.docker.com | sudo sh
git clone https://github.com/parsacoiners/MyST-Railway.git
cd MyST-Railway
cp .env.example .env   # در .env مقدار MYSTNODES_API_KEY را از پروفایل MystNodes خودتان بگذارید
docker compose up -d
```

روی VPS مقدار `MYST_ACTIVE_SERVICES` را خالی بگذارید تا همه‌ی سرویس‌ها از جمله `dvpn` فعال باشند. بعد از چند ثانیه `http://<ip>:4449` (فقط برای IP شما) Node UI را نشان می‌دهد؛ آدرس پرداخت را در Node UI/MMN ست کنید. با ست بودن کلید MystNodes، نود خودش claim می‌شود و شروع به درآمدزایی می‌کند.

- **رایگان ماندن:** اکانت را به Pay As You Go ارتقا ندهید؛ مجموع A1 را بالای 2 OCPU / 12GB نبرید (اگر در دوره‌ی trial بزرگ‌تر ساختید، پیش از پایان ۳۰ روز کوچکش کنید، وگرنه instance حذف می‌شود)؛ سرور را فعال نگه دارید (instance کاملاً بیکار ممکن است توسط Oracle پس گرفته شود؛ ترافیک معمول نود کمک می‌کند).

### 🧪 محیط سندباکس برای تست (GitHub Codespaces)

اگر فعلاً سرور یا VPS ندارید، می‌توانید همین ریپو را داخل **محیط سندباکس ابری GitHub Codespaces** باز کنید و همان‌جا تست بگیرید — بدون نصب هیچ‌چیز روی کامپیوترتان:

۱) در صفحه‌ی ریپو روی **Code ← Codespaces ← Create codespace** بزنید (فایل `.devcontainer/` آماده است: Docker داخل سندباکس نصب می‌شود و پورت ۴۴۴۹ فوروارد می‌شود).
۲) در ترمینال سندباکس: `cp .env.example .env` (اگر می‌خواهید با MystNodes تست کنید، `MYSTNODES_API_KEY` را در `.env` بگذارید) ← `docker compose up -d` ← `make status`.
۳) تب **Ports** در Codespaces روی ردیف ۴۴۴۹ کلیک کنید تا Node UI باز شود.

> ⚠️ صادقانه: سندباکس برای **تست و یادگیری** است، نه درآمد ۲۴/۷ — بعد از مدتی بیکاری می‌خوابد/متوقف می‌شود، سهمیه‌ی ماهانه دارد، و TUN/WireGuard ممکن است داخلش در دسترس نباشد؛ برای درآمد واقعی همان VPS (مثلاً Oracle رایگان بالا) لازم است.

**مقایسه‌ی سندباکس‌های معروف:** ‏**CodeSandbox** هم ۲۴ ساعته روشن نمی‌ماند — سندباکسش بعد از بیکاری hibernate می‌شود و فقط با یک درخواست HTTP بیدار می‌شود (و ورودی UDP ندارد، پس نود VPN رویش درآمدی کار نمی‌کند؛ می‌توانید ریپو را آنجا هم import کنید، ولی پروسسش می‌خوابد). در **Replit** حالت همیشه‌روشن رایگان حذف شده و فقط Reserved VM پولی (از ۱۵ دلار/ماه) همیشه روشن می‌ماند. نتیجه: هیچ سندباکس مرورگری، میزبان ۲۴/۷ رایگانِ نود درآمدی نیست؛ تجربه‌ی «باز کردم و روشن بود» با هزینه‌ی صفر فقط روی VPS واقعی (Oracle رایگان بالا) صدق می‌کند که از مرورگر هم می‌توانید مدیریت‌ش کنید.

### 🛠️ اسکریپت‌ها و دستورها

| دستور | کار |
|---|---|
| `make up` / `make down` | بالا آوردن / متوقف کردن نود |
| `make logs` | دنبال کردن لاگ‌ها |
| `make status` | چاپ وضعیت نود (health، identities، services، ترافیک درآمد) از Tequila API |
| `make backup` | بکاپ `tar.gz` از identity/کیست در `./backups` |
| `make update` | کشیدن آخرین ایمیج و recreate کردن نود (identity ثابت می‌ماند) |
| `make validate` | اعتبارسنجی `railway.json`، اسکریپت‌ها و compose |

`make status` به `curl` نیاز دارد و `jq` اختیاری است. متغیرهای `MYST_API_URL`، `MYST_USERNAME` و `MYST_PASSWORD` را می‌توان در `.env` ست کرد. مسیر API نود از طریق Node UI روی `/tequilapi/...` در دسترس است.

### 🩺 عیب‌یابی

**نود روی MystNodes ثبت (claim) نشده / درآمدی ثبت نمی‌شود.**
ترتیب چک: ۱) متغیر `MYSTNODES_API_KEY` در Railway ست شده و Redeploy کرده‌اید؟ ۲) Volume متصل است (identity عوض نشده)؟ ۳) در لاگ‌ها دنبال `Failed to register identity to MMN` یا `already claimed` بگردید (کلید غلط یا نود قبلاً با حساب دیگری claim شده). بخش `MMN claim` در `make status` هم وضعیت را نشان می‌دهد. تا وقتی سرویس Running نشده، claim اتفاق نمی‌افتد.

**لاگ خطای سرویس `dvpn`/`wireguard` یا `operation not permitted` (روی Railway).**
طبیعی است: این سرویس‌ها TUN و `NET_ADMIN` می‌خواهند که Railway نمی‌دهد. برای همین پیش‌فرض فقط `scraping,data_transfer,monitoring` است. اگر `MYST_ACTIVE_SERVICES` را دستی روی `dvpn` گذاشته‌اید، روی Railway حذفش کنید. Node UI و سرویس‌های پروکسی همچنان باید بالا باشند. برای VPN کامل از VPS استفاده کنید.

**دامنه باز می‌شود ولی `service unavailable`.**
مطمئن شوید نود روی `0.0.0.0:$PORT` گوش می‌دهد (در `docker-entrypoint.sh` ست شده) و Volume متصل است. لاگ‌ها را ببینید: `docker logs -f myst` یا تب Logs در Railway.

**identity گم شده.**
اگر Volume متصل نبود یا پاک شد، هویت نود از بین رفته و باید از نو شروع کرد. از پوشه‌ی `/var/lib/mysterium-node` بکاپ بگیرید:

```bash
make backup
# یا روی Railway:
railway volume files download /var/lib/mysterium-node ./myst-backup
```

### 🔐 نکات امنیتی

- Node UI روی دامنه‌ی عمومی در دسترس است؛ رمز عبور قوی بگذارید.
- keystore/identity روی Volume است — آن را لو ندهید و بکاپ بگیرید.
- آی‌پی نود روی Railway آی‌پی دیتاسنتر Railway است (نه residential). برای نود residential روی سرور اختصاصی اجرا کنید.
- قبل از استقرار، [شرایط استفاده‌ی Railway](https://railway.com/terms) را با اجرای نود VPN تطبیق دهید.

### 📁 ساختار ریپو

```
.
├── Dockerfile                     # نود روی ایمیج رسمی myst + بایند $PORT
├── docker-entrypoint.sh           # entrypoint سازگار با Railway
├── railway.json                   # build/deploy + requiredMountPath
├── docker-compose.yml             # نود کامل WireGuard روی VPS
├── docker-compose.override.yml.example  # آپدیت خودکار با Watchtower
├── cloudflare-pages/              # سایت همراه Cloudflare Pages + GitHub Pages
│   ├── index.html                 # صفحه‌ی دوزبانه با دکمه‌ی سوییچ فارسی/English
│   ├── maker.html                 # 📄 صفحه‌ی مخصوص صفحه‌ساز گیت‌هاب (توکن + تعداد)
│   ├── assets/                    # style.css و app.js و maker.js
│   ├── functions/api/status.js    # Pages Function برای وضعیت نود (MYST_NODE_URL)
│   └── README.md                  # آموزش نصب Cloudflare Pages
├── scripts/
│   ├── node-status.sh             # داشبورد وضعیت از Tequila API
│   ├── backup-identity.sh         # بکاپ identity/کیست
│   └── update.sh                  # آپدیت ایمیج و recreate
├── .github/workflows/ci.yml       # CI: JSON/shell/compose/build
├── .github/workflows/pages.yml    # دیپلوی سایت روی GitHub Pages
├── .env.example
├── Makefile
├── LICENSE                        # MIT
└── README.md
```

---

<a id="en"></a>

## 🇬🇧 English

[🇮🇷 فارسی](#fa) ⬆️

### What this is

A one-click [Railway](https://railway.com) template for a [Mysterium Network](https://mysterium.network) node, plus a Docker Compose setup for a **real** WireGuard node on a VPS, with helper scripts and CI. Fastest zero-setup start: the official Android app — see [`ANDROID-EARN.md`](ANDROID-EARN.md).

### ⚠️ Railway limitation (read first)

A real Mysterium node needs `CAP_NET_ADMIN` and `--net host` to create WireGuard tunnels. **Railway provides neither**, so on Railway the node serves the **Node UI / Tequila API** (port 4449) but cannot run real VPN services — no bandwidth sales, no MMN bounty. For an income-generating node, use the VPS `docker-compose.yml`.

### Quick start — Railway

1. Click **Deploy on Railway** (badge above).
2. Attach a **Volume** at `/var/lib/mysterium-node` (required; holds identity/keystore/config — without it the identity, and thus the claim/earnings history, is lost on every deploy).
3. (To earn) set variable `MYSTNODES_API_KEY` from your mystnodes.com profile and redeploy; set your payout wallet in the MystNodes dashboard.
4. Open the public domain → Node UI. Set a strong password on first login.

`PORT` is injected by Railway automatically; the node binds the UI to `0.0.0.0:$PORT`. Optional: `MYST_ACTIVE_SERVICES` overrides the default `scraping,data_transfer,monitoring` (never add `dvpn`/`wireguard` on Railway — they need TUN).

### ☁️ Companion site on Cloudflare Pages (guide + node status)

`cloudflare-pages/` contains a bilingual (FA/EN, with a language switch button) static site you can publish on **Cloudflare Pages**: install guide, income-mode explanation, and a "node status" button backed by a small Pages Function.

> ⚠️ Cloudflare Pages hosts **static sites only** — the Mysterium node does **not** run there (no Docker, no long-lived processes). The node stays on **Railway** or your **VPS**; Pages is just your guide/dashboard page.

Quick version (full آموزش/install guide: [`cloudflare-pages/README.md`](cloudflare-pages/README.md)):

1. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git**, pick `parsacoiners/MyST-Railway`.
2. Build settings: **Framework preset = None**, **Build command empty**, **Build output directory = `cloudflare-pages`** → Deploy.
3. Optional: set env var `MYST_NODE_URL` (Production) to your Node UI URL, e.g. `https://<your-app>.up.railway.app`, then redeploy — this powers the status button.
4. Or via CLI: `npx wrangler pages deploy cloudflare-pages --project-name myst-railway`

### 🟢 Deploy on Netlify (free Cloudflare alternative, no card)

The single-file Page Maker can be published on **Netlify** (Netlify's free plan needs no card) — that one all-in-one `index.html` goes live at the **site root**. The repo-root `netlify.toml` is preconfigured: Publish directory = `maker-single-file`, Functions = `netlify/functions`, serving the `/api/cf-proxy` and `/api/netlify-proxy` proxies just like on Cloudflare — so from the Netlify-hosted Maker you enter a Netlify (or Cloudflare/GitHub) token + any count and it creates the sites.

1. Sign up at [app.netlify.com](https://app.netlify.com) with GitHub → **Add new site → Import an existing project** → `parsacoiners/MyST-Railway` (branch `main` after the PRs merge).
2. Netlify reads `netlify.toml` automatically; if asked manually: empty Build command, Publish directory = `maker-single-file`, Functions directory = `netlify/functions` → **Deploy site**.
3. Optional (for the node-status widget): Site settings → Environment variables → `MYST_NODE_URL=https://<your-app>.up.railway.app` → Redeploy.
4. CLI from the repo root: `npx netlify deploy --prod --dir=maker-single-file --functions=netlify/functions` (after `npx netlify link`).

> ⚠️ Dashboard drag-and-drop deploys do not include Functions, so `/api/cf-proxy` won't work that way — use Git or CLI deploy for the Page Maker. Note: Netlify hosts the Maker and the sites it creates; the income comes from the nodes the Maker's MystNodes step prepares, running on Railway/VPS — the node itself does not run on Netlify (see the alternatives table below).

### 🌐 Cloudflare alternatives for running the node (honest table)

| Platform | Cloudflare-like? | Card required? | 24/7 node? | Notes |
|---|---|---|---|---|
| **Netlify / GitHub Pages** | Yes (static + functions) | No (free) | ❌ | Site/Maker hosting only; the node cannot run there |
| **Render** | Yes (PaaS dashboard) | For paid plans | ⚠️ Free sleeps, ephemeral disk | Ready `render.yaml` (Starter plan + disk) |
| **Fly.io** | Yes (PaaS dashboard) | Yes | ✅ | Ready `fly.toml`; small machine, a few $/mo |
| **Railway** | Yes | Plan required | ✅ | This repo's main path (`railway.json`) |
| **Oracle Cloud Always Free** | No (real ARM VPS) | Identity verification only (never charged) | ✅ | Best truly-free path for full VPN; guide in the VPS section below |
| **VPS (Hetzner…) | No (raw server) | Yes | ✅ | Cheapest real path: `docker-compose.yml` + Maker kits |

The one truly-free exception for a 24/7 node is **Oracle Cloud Always Free** (card only for identity verification, never charged — guide in the VPS section below). Every other free platform either sleeps, has an ephemeral disk, or cannot run the node at all.

### 📄 Page Maker — generate pages with an API token (Cloudflare or GitHub)

Inside the site there is a **special Page Maker page**: [`cloudflare-pages/maker.html`](cloudflare-pages/maker.html) with two modes (default: Cloudflare):

**☁️ Cloudflare mode (directly on Cloudflare):**
1. Create a custom API token in the Cloudflare dashboard (My Profile → API Tokens) with account permission **Cloudflare Pages: Edit** (plus **Account: Read** for auto-detecting the Account ID).
2. Paste the token, **any page count you like** (1–100) and a base name — the token stays in your browser and goes straight to `api.cloudflare.com`.
3. It creates one Pages project per number and deploys a generated `index.html` via Direct Upload; each page is live at `<name>.pages.dev`. On Cloudflare Pages itself the API calls go through the same-origin Pages Function (`/api/cf-proxy`) so the Maker works on `pages.dev` without browser CORS issues (GitHub Pages/preview fall back to calling the API directly).
4. **Step 2 — automatic MystNodes activation:** also enter the MystNodes token; each slot gets an Activation page deployed and a private env file prepared (local download only, never inside the public pages). On each node (Railway/VPS), setting `MYSTNODES_API_KEY` and redeploying makes the node **connect to MystNodes by itself, auto-claim, and start its services** — note the VPN node itself does not run on Cloudflare; Cloudflare only hosts each slot's page. Each slot also gets a ready-to-run VPS kit (`docker-compose.<slot>.yml`) downloadable from the Maker — put the token in a neighbouring `.env` and run `docker compose up -d`.

**🟢 Netlify mode (directly on Netlify):** paste a Netlify personal access token (from `app.netlify.com/user/applications`) and any count into the Maker; it creates the sites and deploys `index.html` via the Netlify API (`<name>.netlify.app`). On Cloudflare Pages/Netlify the calls go through the same-origin `/api/netlify-proxy`; on GitHub Pages it tries the API directly.

**📄 Single-file version (everything in one HTML):** the `maker-single-file/` folder holds a single `index.html` with all CSS/JS inlined — open that file directly in a browser, or drop the folder onto Netlify Drop / Cloudflare Pages (Direct Upload) / GitHub Pages; no other files needed. Generated from the main Maker with `python3 scripts/build-maker-single.py` (guide: `maker-single-file/README.md`).

**🐙 GitHub mode (into the repo, for GitHub Pages):** with a fine-grained GitHub token (this repo only, Contents: Read and write) the pages are committed under `cloudflare-pages/generated/` in a single commit.

> ℹ️ GitHub Pages publishing: `.github/workflows/pages.yml` deploys `maker-single-file/index.html` at the site root (`/`) plus GitHub-mode pages under `/generated/`, from `main`. (Pages' "Deploy from a branch" mode only offers `/` and `/docs` — an arbitrary folder like `maker-single-file` cannot be selected there, so the folder is chosen in the workflow itself.) Identical copies also live at the repo-root `index.html` and in `docs/index.html` (all three generated by one script and kept in sync in CI), so branch mode `/` or `/docs` serves the Maker at the site root too. Pages must be enabled **once, manually** (Settings → Pages → Build and deployment → Source: **GitHub Actions**) — the workflow's own token is not allowed to create the Pages site.

### Quick start — VPS (real node)

```bash
git clone https://github.com/parsacoiners/MyST-Railway.git
cd MyST-Railway
cp .env.example .env
make up
make status
```

Open `http://<vps-ip>:4449`, claim the node in [MMN](https://my.mysterium.network) and set the payout address.

### 🆓 Truly free VPS: Oracle Cloud Always Free (no monthly payment)

If you want a VPS but pay nothing monthly, the best real option is **Oracle Cloud Free Tier**: an always-on Linux ARM VPS with a public IP and inbound UDP — exactly what the VPN node needs, and what Netlify/Cloudflare/free Render cannot give.

- **Card:** at sign-up Oracle asks most users for a Visa/Mastercard (or a debit card that works like a credit card; prepaid/virtual/PIN cards are not accepted) **only for identity verification** — a temporary hold that is released within a few days, with **no charge** for Always Free resources. You pay nothing unless you upgrade to Pay As You Go. (One free account per person.)
- Always Free resources live only in the **home region** chosen at sign-up (it cannot be changed later); closest to Europe: Frankfurt and Amsterdam.

Steps:

1. Sign up at [oracle.com/cloud/free](https://www.oracle.com/cloud/free/) (pick a nearby home region) and open the Console.
2. **Compute → Instances → Create instance:** shape **Ampere A1 (ARM)** with at most **2 OCPU / 12 GB RAM in total** across all A1s (current free allowance), image **Ubuntu 24.04 ARM64**, assign a public IPv4, add your SSH key. If you hit "Out of host capacity", retry after a few hours (free capacity fills up).
3. In **Networking → VCN → Security List** add ingress rules: `TCP 22` (SSH, your IP only), `TCP 4449` (Node UI, your IP only), `UDP 51820` (WireGuard).
4. SSH in (`ssh ubuntu@<ip>`), install Docker and run the node:

```bash
curl -fsSL https://get.docker.com | sudo sh
git clone https://github.com/parsacoiners/MyST-Railway.git
cd MyST-Railway
cp .env.example .env   # set MYSTNODES_API_KEY from your MystNodes profile
docker compose up -d
```

Leave `MYST_ACTIVE_SERVICES` unset on a VPS so all services including `dvpn` run. Seconds later `http://<ip>:4449` (your IP only) shows the Node UI; set the payout address in the Node UI/MMN. With the MystNodes key set, the node claims itself and starts earning.

- **Staying free:** never upgrade to Pay As You Go; keep total A1 at/under 2 OCPU / 12 GB (if you built bigger during the 30-day trial, shrink before it ends or the instances are deleted); keep the instance active (a fully idle Always Free instance may be reclaimed — normal node traffic helps).

### 🧪 Sandbox environment for testing (GitHub Codespaces)

No server yet? Open this repo in a **GitHub Codespaces cloud sandbox** and test right there — nothing to install locally:

1. On the repo page: **Code → Codespaces → Create codespace** (the `.devcontainer/` config is ready: Docker-in-Docker is installed and port 4449 is forwarded).
2. In the codespace terminal: `cp .env.example .env` (set `MYSTNODES_API_KEY` if you want to test with MystNodes) → `docker compose up -d` → `make status`.
3. Open the **Ports** tab in Codespaces and click the 4449 row to open the Node UI.

> ⚠️ Honest note: a sandbox is for **testing/learning**, not 24/7 income — it stops after idle time, has a monthly quota, and TUN/WireGuard may not be available inside it. Real income still needs a real VPS (e.g. the free Oracle one above).

**Popular sandboxes compared:** **CodeSandbox** does not stay on 24/7 either — its sandbox hibernates after idle time and only wakes on an HTTP request (and it has no inbound UDP, so a VPN node earns nothing there; you can import this repo into it too, but the process sleeps). On **Replit** the free Always On mode is gone — only the paid Reserved VM (from $15/month) never sleeps. Bottom line: no browser sandbox is a free 24/7 earning-node host; the zero-cost "open it and it's running" experience is a real VPS (free Oracle above), which you can also manage from the browser.

### Scripts / Makefile

`make up|down|logs|status|backup|update|validate` — see the table above. `node-status.sh` talks to the Node UI's Tequila API proxy at `/tequilapi/...` and needs `curl` (optional `jq`).

### Security

- Node UI is public — use a strong password.
- Back up `/var/lib/mysterium-node` (`make backup`).
- Railway gives you a datacenter IP, not a residential one.
- Check [Railway's terms](https://railway.com/terms) before running a VPN node.

---

## 🤝 مشارکت / Contributing

با پول‌ریکوئست خوش‌آمدید: اعتبارسنجی با `make validate`، و CI هم `railway.json`، سینتکس shell و build ایمیج را چک می‌کند. لطفاً identity، keystore یا رمزها را کامیت نکنید (در `.gitignore` هست).

## 📄 لایسنس / License

[MIT](LICENSE) — مگر در مواردی که خود نود Mysterium (GPL-3.0) رعایت شود.

## 🔗 لینک‌ها / Links

- مخزن رسمی نود: <https://github.com/mysteriumnetwork/node>
- داکیومنت‌های نود: <https://github.com/mysteriumnetwork/documentation>
- راهنمای Docker: <https://docs.mysterium.network/node-runners/setup/docker>
- MMN (claim نود و بونو): <https://my.mysterium.network>
- ایمیج Docker: <https://hub.docker.com/r/mysteriumnetwork/myst>
- Railway: <https://railway.com>
- Cloudflare Pages: <https://pages.cloudflare.com> — آموزش نصب این ریپو: [`cloudflare-pages/README.md`](cloudflare-pages/README.md)
