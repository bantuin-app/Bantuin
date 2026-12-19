# Web Landing & Download APK Bantuin

Folder `web/` berisi halaman web statis untuk memperkenalkan aplikasi **Bantuin** sekaligus menyediakan tautan unduhan langsung file APK Android (`downloads/bantuin-v1.0.apk`).

## Menjalankan Secara Lokal

```powershell
cd web
npm run dev
```

Lalu buka `http://localhost:5173` di browser.

## Memperbarui File APK

Bangun APK debug/release terbaru dari root project, lalu salin ke `web/downloads/bantuin-v1.0.apk`:

```powershell
.\gradlew assembleDebug
Copy-Item "app\build\outputs\apk\debug\app-debug.apk" "web\downloads\bantuin-v1.0.apk" -Force
```

## Deploy Online (Agar Mudah Diakses Orang Lain)

1. **Netlify Drop / Vercel / Cloudflare Pages**: Unggah folder `web/` (beserta `web/downloads/bantuin-v1.0.apk`) untuk langsung mendapatkan link publik HTTPS.
2. **GitHub Pages**: Karena file `*.apk` diabaikan oleh `.gitignore`, unggah `bantuin-v1.0.apk` ke **GitHub Releases**, lalu ubah `href="downloads/bantuin-v1.0.apk"` di `web/index.html` menjadi URL aset release tersebut.
