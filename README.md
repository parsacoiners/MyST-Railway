# MyST-Railway

استقرار نود [Mysterium Network](https://mysterium.network) (dVPN) روی [Railway](https://railway.com) به‌صورت یک‌کلیکی — به‌همراه نسخه‌ی VPS برای نود درآمدزای واقعی.

> **English:** One-click Railway template that runs a Mysterium Network node (Node UI / Tequila API on port 4449), plus a Docker Compose setup for a real WireGuard node on a VPS.

[![Deploy on Railway](https://railway.com/button.svg)](https://railway.com/new/template?template=https://github.com/parsacoiners/MyST-Railway)

---

## ⚠️ اول این جدول را بخوانید — چه چیزی روی Railway کار می‌کند

نود واقعی Mysterium برای ساخت سرویس VPN به‌صورت واقعی (WireGuard) به این دو چیز نیاز دارد:

- `CAP_NET_ADMIN` — برای ساخت interface تونل WireGuard
- `--net host` — برای تشخیص درست IP عمومی و انتشار پورت‌های سرویس

**Railway هیچ‌کدام را به کانتینر نمی‌دهد.** بنابراین:

| قابلیت | روی Railway | روی VPS (Compose) |
|---|:---:|:---:|
| Node UI و Tequila API (پورت ۴۴۴۹) | ✅ | ✅ |
| ساخت identity نود و ذخیره‌ی آن | ✅ | ✅ |
| سرویس VPN واقعی (WireGuard) | ❌ | ✅ |
| کسب درآمد / دریافت بونوی MMN | ❌ | ✅ |

یعنی استقرار روی Railway برای **رابط مدیریتی نود، آزمایش و بررسی** مناسب است؛ اما چون سرویس VPN واقعی روی Railway بالا نمی‌آید، نود شما ترافیکی نمی‌فروشد و درآمدی ندارد. اگر هدف کسب درآمد است، حتماً از نسخه‌ی VPS در پایین استفاده کنید.

---

## 📁 ساختار فایل‌ها

| فایل | کاربرد |
|---|---|
| `Dockerfile` | امضای نود روی ایمیج رسمی `mysteriumnetwork/myst`؛ UI را روی `0.0.0.0:$PORT` باز می‌کند |
| `docker-entrypoint.sh` | entrypoint که entrypoint رسمی نود را با پرچم‌های مناسب Railway صدا می‌زند |
| `railway.json` | تنظیمات Build/Deploy + `requiredMountPath` برای ساخت Volume |
| `docker-compose.yml` | نود کامل (WireGuard) روی یک VPS لینوکسی |
| `.gitignore` | جلوگیری از کامیت شدن identity و کیستوها |

---

## 🚀 استقرار روی Railway (Node UI / API)

### ۱) دکمه‌ی یک‌کلیکی
روی دکمه‌ی **Deploy on Railway** در بالا کلیک کنید. Railway همین ریپو را می‌سازد (Dockerfile شناسایی می‌شود).

### ۲) ساخت Volume (اجباری)
چون `deploy.requiredMountPath` روی `/var/lib/mysterium-node` تنظیم شده، Railway از شما می‌خواهد یک **Volume** بسازید و آن را روی همین مسیر mount کنید.

> این پوشه شامل identity، keystore و `config.toml` نود است. اگر آن را جا بیندازید، هویت نود گم می‌شود و باید از نو شروع کنید.

اگر دکمه‌ی یک‌کلیکی خودش Volume نساخت، دستی از منوی پروژه در Railway یک Volume بسازید و آن را به سرویس با mount path زیر وصل کنید:

```
/var/lib/mysterium-node
```

### ۳) دامنه‌ی عمومی و ورود به Node UI
بعد از آن‌که سرویس **Active** شد، دامنه‌ی عمومی را از `Settings → Networking` بردارید و در مرورگر باز کنید. باید صفحه‌ی **Node UI** نود را ببینید (healthcheck هم همین مسیر `/` است).

- اولین ورود، تغییر رمز عبور **اجباری** است — رمز قوی بگذارید.
- در تنظیمات: آدرس پرداخت (ERC-20 یا Polygon) را وارد کنید.

### ۴) متغیرها
| متغیر | کی ست می‌شود | توضیح |
|---|---|---|
| `PORT` | Railway (خودکار) | نود روی همین پورت Node UI را باز می‌کند؛ با `--ui.port` به آن متصل می‌شود. در حالت لوکال پیش‌فرض `4449` است |

نود از طریق پرچم‌های CLI و فایل `config.toml` کار می‌کند (پشتیبانی از متغیر محیطی برای تنظیمات نامحدود نیست)، بنابراین تنظیمات بیشتر را از داخل Node UI انجام دهید.

---

## 🐧 استقرار نود واقعی روی VPS (برای کسب درآمد)

نودی که واقعاً VPN می‌سازد و درآمد دارد باید روی یک VPS لینوکسی اجرا شود (Hetzner، Contabo، Hetzner-like، …). شرط‌ها: Docker، IP عمومی، و اینکه فایروال به UDP/TCP اجازه دهد.

```bash
git clone https://github.com/parsacoiners/MyST-Railway.git
cd MyST-Railway
docker compose up -d
docker logs -f myst
```

بعد از چند ثانیه آدرس `http://<vps-ip>:4449` را باز کنید و همان مراحل ورود/تنظیم را طی کنید. هویت نود روی Volume به نام `myst-data` ذخیره می‌شود و با ری‌استارت گم نمی‌شود.

نود را در [MMN](https://my.mysterium.network) claim کنید و آدرس پرداخت را در Node UI تنظیم کنید تا بونو دریافت کنید.

---

## 🧰 عیب‌یابی

**لاگ خطای `operation not permitted` یا `NET_ADMIN` دارد (روی Railway).**
طبیعی است: Railway اجازه‌ی ساخت interface تونل را نمی‌دهد، پس سرویس VPN غیرفعال است. Node UI همچنان باید بالا باشد. برای نود واقعی از VPS استفاده کنید.

**دامنه باز می‌شود ولی `service unavailable`.**
ـ مطمئن شوید نود روی `0.0.0.0:$PORT` گوش می‌دهد (در `docker-entrypoint.sh` ست شده). ـ لاگ‌ها را بررسی کنید: `docker logs -f myst` یا تب Logs در Railway.

**identity گم شده.**
اگر Volume متصل نبود یا پاک شده، هویت نود از بین می‌رود. از پوشه‌ی `/var/lib/mysterium-node` بکاپ بگیرید:

```bash
railway volume files download /var/lib/mysterium-node ./myst-backup
```

---

## 🔐 نکات امنیتی

- Node UI روی دامنه‌ی عمومی Railway در دسترس است؛ رمز عبور قوی بگذارید و آن را لو ندهید.
- keystore/identity روی Volume است — آن را دور از دسترس نگه دارید و بکاپ بگیرید.
- آی‌پی نود روی Railway آی‌پی دیتاسنتر Railway است (نه آی‌پی خانگی/residential). اگر برای کیفیت سرویس به آی‌پی residential نیاز دارید، باید روی سرور اختصاصی/VPN خانگی اجرا کنید.
- قبل از استقرار، [شرایط استفاده‌ی Railway](https://railway.com/terms) را با اجرای نود VPN تطبیق دهید.

---

## 🔗 منابع

- مخزن رسمی نود: <https://github.com/mysteriumnetwork/node>
- داکیومنت‌های نود: <https://github.com/mysteriumnetwork/documentation>
- راهنمای Docker نود: <https://docs.mysterium.network/node-runners/setup/docker>
- MMN (claim نود و بونو): <https://my.mysterium.network>
- ایمیج Docker: <https://hub.docker.com/r/mysteriumnetwork/myst>
