# 📄 صفحه‌ساز تک‌فایل — همه‌چیز داخل یک HTML

این فولدر فقط **یک فایل** دارد: `index.html`. همه‌ی CSS و JavaScript داخل خودِ همین
فایل است؛ هیچ فایل دیگری لازم نیست. همین یک فایل را باز کنید، توکن و تعداد دلخواه
را وارد کنید؛ همان تعداد سایت/صفحه ساخته و منتشر می‌شود:

- 🟢 **حالت Netlify:** توکن Netlify → ساخت سایت‌ها و دیپلوی خودکار `index.html`
  (آدرس هرکدام: `https://<name>.netlify.app`)
- ☁️ **حالت Cloudflare:** توکن Cloudflare → ساخت پروژه‌های Cloudflare Pages و دیپلوی مستقیم
- 🐙 **حالت GitHub:** توکن GitHub → ساخت فایل صفحه‌ها داخل ریپو، برای GitHub Pages
- 🔑 **مرحله ۲ MystNodes (اختیاری، در حالت‌های Netlify و Cloudflare):** توکن MystNodes
  → صفحه‌ی فعال‌سازی نود برای هر اسلات + دانلود فایل env خصوصی + کیت VPS هر اسلات
  (نود روی Railway/VPS خودش به‌صورت خودکار وصل و فعال می‌شود)

## روش‌های استفاده

1. **مستقیم روی کامپیوتر:** فایل `index.html` را دانلود و با مرورگر باز کنید (دابل‌کلیک).
2. **Netlify Drop:** در [app.netlify.com](https://app.netlify.com) ← Sites ←
   «Want to deploy a new site without connecting to Git»، کل فولدر
   `maker-single-file` را بکشید و رها کنید.
3. **Cloudflare Pages:** داشبورد Cloudflare ← Workers & Pages ← Create ←
   Direct Upload، همین فولدر را آپلود کنید.
4. **GitHub Pages:** در همین ریپو آماده است — ورک‌فلوی
   `.github/workflows/pages.yml` همین `index.html` را در ریشه‌ی سایت
   منتشر می‌کند؛ کافی است یک بار در Settings → Pages ← Source را روی
   **GitHub Actions** بگذارید (در حالت «Deploy from a branch» فقط
   `/ (root)` و `/docs` قابل انتخاب‌اند و فولدر دلخواه در کار نیست).
   برای ریپوی دیگر: یا همین ورک‌فلو را کپی کنید، یا فایل را در
   پوشه‌ی `docs/` بگذارید و در Pages گزینه‌ی `/docs` را انتخاب کنید.

> روی هاست‌های استاتیکِ بدون تابع (مثل باز کردن مستقیم فایل یا GitHub Pages)،
> ابزار مستقیم به API همان سرویس وصل می‌شود. اگر مرورگر به‌خاطر CORS اجازه نداد
> و خطای شبکه دیدید، نسخه‌ی کامل سایت در پوشه‌ی `cloudflare-pages` ریپو را روی
> Cloudflare Pages یا Netlify منتشر کنید تا پروکسی هم‌مبدأ (`/api/cf-proxy` و
> `/api/netlify-proxy`) کار کند.

## ⚠️ امنیت توکن‌ها

- توکن‌ها فقط داخل مرورگر شما استفاده می‌شوند؛ ذخیره، ارسال یا منتشر نمی‌شوند.
- توکن را برای هیچ‌کس (از جمله من) نفرستید؛ بعد از پایان کار باطلش کنید —
  مخصوصاً توکن Netlify که دسترسی کامل به اکانت دارد.
- توکن MystNodes هم فقط برای دانلود فایل env روی دستگاه خودتان استفاده می‌شود و
  داخل صفحات عمومی نوشته نمی‌شود؛ آن فایل را مثل یک راز نگه دارید.

## برای توسعه‌دهنده‌ها

این فایل دستی ویرایش نمی‌شود؛ از روی نسخه‌ی اصلی ساخته می‌شود:

```
cloudflare-pages/maker.html + cloudflare-pages/assets/  (style.css, app.js, maker.js)
        └─ python3 scripts/build-maker-single.py ─►  maker-single-file/index.html
```

بعد از هر تغییر در نسخه‌ی اصلی، اسکریپت را دوباره اجرا کنید (CI ریپو هم
همگام‌بودن این فایل با نسخه‌ی اصلی را چک می‌کند).

---

## English (short)

`index.html` in this folder is the whole Page Maker in **one single file** — all
CSS/JS inlined, no other files needed. Open it directly in a browser, or drop this
folder onto Netlify Drop, Cloudflare Pages Direct Upload, or publish it via GitHub
Pages. Enter a platform token (Netlify / Cloudflare / GitHub) plus any count
(1–100) and the Maker creates that many sites/pages and deploys them; the optional
MystNodes step prepares per-slot Node activation on Railway/VPS. Tokens never leave
your browser; revoke them after use. Regenerate with
`python3 scripts/build-maker-single.py` after editing `cloudflare-pages/`.
