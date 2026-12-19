<p align="center">
  <img src="assets/images/bantuin-banner.jpg" alt="Banner Bantuin, aplikasi Android layanan jasa harian" width="100%">
</p>

<h1 align="center">Bantuin</h1>

<p align="center">
  Aplikasi Android native untuk menghubungkan pelanggan dengan penyedia jasa harian rumah tangga dan kos di sekitar Malang.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Kotlin-2.2.10-7F52FF?style=flat-square&logo=kotlin&logoColor=white" alt="Kotlin 2.2.10">
  <img src="https://img.shields.io/badge/Jetpack%20Compose-BOM%202026.02.01-4285F4?style=flat-square&logo=jetpackcompose&logoColor=white" alt="Jetpack Compose">
  <img src="https://img.shields.io/badge/Material%203-UI-0061A4?style=flat-square" alt="Material 3">
  <img src="https://img.shields.io/badge/Supabase-3.1.1-3ECF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase 3.1.1">
  <img src="https://img.shields.io/badge/Android-minSdk%2026%20%7C%20targetSdk%2035-3DDC84?style=flat-square&logo=android&logoColor=white" alt="Android SDK">
</p>

---

## Daftar Isi

- [Tentang Proyek](#tentang-proyek)
- [Tampilan Aplikasi](#tampilan-aplikasi)
- [Fitur Utama](#fitur-utama)
- [Arsitektur dan Struktur Direktori](#arsitektur-dan-struktur-direktori)
- [Teknologi dan Dependensi](#teknologi-dan-dependensi)
- [Menjalankan Proyek](#menjalankan-proyek)
- [Pengujian](#pengujian)
- [Akun Demo](#akun-demo)
- [Catatan dan Rencana Lanjutan](#catatan-dan-rencana-lanjutan)

---

## Tentang Proyek

Bantuin membantu pelanggan menemukan teknisi terdekat, memperkirakan biaya di muka, memilih jadwal bebas bentrok, dan memantau progres pekerjaan langsung dari satu aplikasi. Aplikasi ini mendukung 6 kategori layanan di area Malang (pusat default di Alun-alun Malang):

| Kategori | Cakupan Layanan |
| --- | --- |
| Teknisi Listrik | Korslet, saklar, panel, dan MCB |
| Teknisi AC & Elektronik | Cuci AC, perbaikan kulkas, dan TV |
| Tukang Bangunan | Atap bocor, kran air, dan cat dinding |
| Jasa Kebersihan | Deep clean kamar mandi dan kos |
| Angkut Barang | Pindahan kos, perabot, dan lemari |
| Pipa & Pompa Air | Saluran mampet, pompa air, dan tandon |

Bantuin berjalan dalam dua mode yang dipilih otomatis saat startup di [BantuinApp.kt](app/src/main/java/id/bantuin/app/BantuinApp.kt):

- **Mode Cloud (Supabase):** aktif jika `SUPABASE_URL` dan `SUPABASE_ANON_KEY` diisi pada `local.properties` atau environment variable. Menggunakan Auth, PostgREST, Realtime WebSocket, dan fungsi RPC PostgreSQL.
- **Mode Offline / Demo Mandiri:** aktif otomatis tanpa kredensial cloud, memakai `FakeBantuinRepository` dengan 15 profil mitra demo di Malang. Pada mode cloud, kegagalan jaringan tidak dialihkan diam-diam ke data demo.

---

## Tampilan Aplikasi

### Alur Pemesanan Pelanggan

Menampilkan beranda pelanggan, rekomendasi mitra berdasarkan skor gabungan, pemilihan jadwal bebas konflik, dan rincian estimasi tarif transparan.

<p align="center">
  <img src="assets/images/demo-booking-flow.jpg" alt="Alur pemesanan Bantuin: Beranda Pelanggan, Rekomendasi Teknisi Listrik, Pilih Jadwal Servis, dan Estimasi Tarif & Order" width="100%">
</p>

### Pelacakan Pesanan, Profil Multi-Peran, dan Dashboard Mitra

Menampilkan halaman detail dan riwayat status pesanan, profil pelanggan, profil usaha mitra kerja, serta dashboard Provider Trust Score dan metrik kinerja 30 hari.

<p align="center">
  <img src="assets/images/demo-tracking-dashboard.jpg" alt="Tampilan lanjutan Bantuin: Detail & Status Pesanan, Profil Pelanggan, Profil Mitra Kerja, dan Dashboard Kinerja & Keuangan" width="100%">
</p>

> *Catatan: tidak semua layar ditampilkan pada gambar di atas. Layar lain di dalam proyek meliputi Chat per Pesanan, Pembayaran QRIS, Konfirmasi Selesai Model Geser (`SlideToConfirmBar`), Kalender Mitra, Kelola Layanan, Penarikan Saldo, Notifikasi, dan Pengaturan.*

---

## Fitur Utama

### Algoritma Inti (F1 sampai F4)

Seluruh konstanta bisnis dikelola terpusat di [BantuinConfig.kt](app/src/main/java/id/bantuin/app/core/config/BantuinConfig.kt).

| Modul | Implementasi | Ringkasan Logika |
| --- | --- | --- |
| **F1 Matchmaking & Radius Dinamis** | `MatchmakingUseCase`, `DynamicRadiusExpansionUseCase` | Menghitung jarak dengan rumus Haversine dalam radius default `10 km` dan opsi perluasan ke `20 km` bila kandidat kurang dari batas minimum. Skor akhir memadukan jarak `50%`, rating `35%`, dan rasio penyelesaian `15%`, dengan pengali penalti `0.7x` untuk mitra berstatus anomali. Dilengkapi filter jarak, rating, mitra terpercaya, bookmark, dan 5 opsi pengurutan. |
| **F2 Estimasi Tarif Dinamis** | `CostEstimatorUseCase` | Menggunakan `BigDecimal` dari tarif dasar ditambah ongkos jarak (`Rp 2.000/km`), pengali kompleksitas (`1.00x` ringan, `1.25x` sedang, `1.50x` berat), dan tambahan tunggal `+20%` untuk jam malam (`20:00 sampai 06:00` WIB) atau layanan darurat. Total dibulatkan ke atas ke kelipatan `Rp 500`. |
| **F3 Deteksi Konflik Jadwal** | `SchedulingConflictDetector`, constraint `bookings_no_overlap` | Memvalidasi hari aktif mitra (`OFF`, `ON`, `ALWAYS_ON`), waktu yang sudah lewat, jam operasional, dan jeda perjalanan `30 menit` antar-pesanan. Menyediakan hingga `3` saran slot alternatif saat bentrok. Di PostgreSQL, constraint eksklusi `bookings_no_overlap` berbasis `btree_gist` mencegah double booking secara atomik. Pesanan `PENDING` kedaluwarsa setelah `15 menit`. |
| **F4 Trust Score & Deteksi Anomali** | `TrustScoreUseCase`, trigger `refresh_provider_trust` | Mengevaluasi jendela `30 hari` dengan bobot rating `45%`, ketepatan SLA `35%` (toleransi `15 menit`), dan reliabilitas bebas batal `20%`. Mitra baru memperoleh skor awal `70.0` dengan badge `NEW` tanpa status anomali. Anomali aktif jika skor `< 60` atau rasio pembatalan `> 20%`, lalu otomatis memengaruhi peringkat F1. |

### Pengalaman Transaksi dan Operasional

- **Multi-peran tanpa logout:** pengguna dapat beralih antara mode Pelanggan dan Mitra atau mengaktifkan akun mitra langsung dari menu Pengaturan melalui RPC `enable_provider_role`.
- **Pembayaran tunai dan QRIS:** pelanggan dapat memilih bayar di tempat (`CASH`) atau layar simulasi `QRIS` (`QrisPaymentScreen`). Mitra menyelesaikan pesanan lewat `CompleteOrderConfirmScreen` dengan `SlideToConfirmBar` yang mewajibkan status lunas QRIS atau centang penerimaan tunai.
- **Dompet dan pencairan dana mitra:** analitik memisahkan pendapatan tunai dan non-tunai (`CalculateProviderRevenueUseCase`). Hanya pesanan `SELESAI` bertipe `QRIS` yang berstatus `PAID` yang masuk ke saldo siap cair (`MIN_PAYOUT_AMOUNT = Rp 20.000`, `PAYOUT_ADMIN_FEE = Rp 2.500`).
- **Chat per pesanan:** pesan dikirim dan diterima lewat Supabase Realtime pada tabel `booking_messages`, dilindungi kebijakan RLS agar hanya pelanggan dan mitra pesanan terkait yang dapat membaca atau mengirim pesan.
- **Lokasi GPS dan peta OSMDroid:** mendeteksi titik lokasi via `FusedLocationProviderClient` dan `Geocoder`, dengan fallback ketuk pin langsung pada peta OSMDroid (tanpa API key Google Maps) serta 4 preset area Malang.
- **Tema dan aksesibilitas:** mendukung pilihan tema `Ikuti Sistem`, `Mode Terang`, dan `Mode Gelap` dengan rasio kontras WCAG AA, ikon layanan kustom berbasis Compose `Canvas`, serta dukungan *reduced motion*.

---

## Arsitektur dan Struktur Direktori

Aplikasi menerapkan **Clean Architecture** dengan **MVVM** dan **Repository Pattern**. Dependency injection dilakukan secara manual lewat `BantuinApp` dan `BantuinViewModelFactory` (tanpa Hilt/KSP) untuk mempercepat build dan menjaga setiap ViewModel mudah diuji dengan JUnit.

```text
Bantuin/
├── assets/images/               # Banner dan tangkapan layar aplikasi untuk README
├── app/src/
│   ├── main/java/id/bantuin/app/
│   │   ├── core/                # Konstanta bisnis, session/theme/settings/chat store, lokasi, utilitas WIB & Rupiah
│   │   ├── domain/              # Model domain, kontrak repository, dan use case (F1 sampai F4, bookmark, wallet)
│   │   ├── data/                # SupabaseBantuinRepository, DTO, SupabaseClientProvider, dan FakeBantuinRepository
│   │   └── ui/                  # Layar Jetpack Compose, ViewModel (StateFlow), komponen bersama, navigasi, tema
│   └── test/java/id/bantuin/app/ # 25 file unit test (use case, repository, ViewModel, store, navigasi)
└── supabase/
    ├── migrations/              # Skema PostgreSQL, RPC, trigger, exclusion constraint, dan RLS policy
    └── seed.sql                 # Data dan akun demo opsional
```

---

## Teknologi dan Dependensi

| Lapisan | Teknologi |
| --- | --- |
| Bahasa & Build | Kotlin `2.2.10`, Android Gradle Plugin `9.3.2`, Gradle `9.5.0`, JDK `17` |
| Target Android | `minSdk 26`, `targetSdk 35`, `compileSdk 37` |
| UI & Navigasi | Jetpack Compose (BOM `2026.02.01`), Material 3, Navigation Compose `2.8.4`, Coil Compose `2.7.0` |
| Async & Serialisasi | Kotlin Coroutines `1.9.0`, `kotlinx-datetime` `0.6.1`, `kotlinx-serialization-json` `1.7.3` |
| Backend & Database | Supabase-kt `3.1.1` (`postgrest-kt`, `auth-kt`, `realtime-kt`), PostgreSQL (`btree_gist`, `pgcrypto`, RLS, trigger, RPC) |
| HTTP & WebSocket | Ktor `ktor-client-okhttp` `3.0.3` (dipilih agar WebSocket Supabase Realtime berjalan) |
| Lokasi & Peta | Google Play Services Location `21.3.0`, OSMDroid `6.1.18` |
| Pengujian | JUnit `4.13.2`, `kotlinx-coroutines-test` `1.9.0` |

---

## Menjalankan Proyek

### Prasyarat

- Android Studio versi terbaru dengan dukungan AGP `9.3.2`
- JDK `17`
- Android SDK (`minSdk 26`, `compileSdk 37`)

### 1. Clone Repositori

```bash
git clone <url-repositori-bantuin>
cd Bantuin
```

### 2. Pilih Mode Aplikasi

#### Opsi A: Mode Offline / Demo Mandiri

Biarkan `local.properties` hanya berisi konfigurasi `sdk.dir` tanpa `SUPABASE_URL` dan `SUPABASE_ANON_KEY`. Aplikasi otomatis menggunakan `FakeBantuinRepository` dengan 15 mitra demo di Malang.

#### Opsi B: Mode Cloud (Supabase)

1. Buat proyek Supabase, lalu jalankan skrip SQL di folder `supabase/migrations/` secara berurutan pada SQL Editor:
   - `001_init.sql`
   - `002_fix_auth_and_grants.sql`
   - `003_provider_trust_and_completion.sql`
   - `003_security_hardening.sql`
   - `004_ux_chat_payment_wallet.sql`
   - `005_review_outcomes_and_trust.sql`
   - `006_fix_new_provider_anomaly_default.sql`
   - `006_remove_slot_lock.sql`
   - `007_chat_permissions.sql`
   - `supabase/seed.sql` *(opsional, untuk data dan akun demo)*
2. Tambahkan kredensial proyek pada `local.properties` (lihat contoh di [.env.example](.env.example); jangan commit `local.properties` ke Git):

   ```properties
   SUPABASE_URL=https://<project-id>.supabase.co
   SUPABASE_ANON_KEY=<your-anon-key>
   ```

### 3. Build APK

```bash
# Linux / macOS
./gradlew assembleDebug
./gradlew assembleRelease

# Windows PowerShell
.\gradlew.bat assembleDebug
```

Hasil APK debug tersimpan di `app/build/outputs/apk/debug/app-debug.apk`.

---

## Pengujian

Repositori ini memiliki 25 file unit test di `app/src/test/java/id/bantuin/app/` yang mencakup logika F1 sampai F4, ekspansi radius, kalkulasi dompet mitra, repository, ViewModel, navigasi, lokasi, serta store preferensi.

```bash
# Linux / macOS
./gradlew testDebugUnitTest lintDebug --console=plain

# Windows PowerShell
.\gradlew.bat testDebugUnitTest lintDebug --console=plain
```

Laporan HTML hasil pengujian tersedia di `app/build/reports/tests/testDebugUnitTest/index.html`.

---

## Akun Demo

Seluruh akun bawaan dari `supabase/seed.sql` dan mode offline memakai kata sandi `Demo12345!`:

| Peran | Email |
| --- | --- |
| Pelanggan | `pelanggan1@bantuin.test`, `pelanggan2@bantuin.test` |
| Mitra | `mitra01@bantuin.test` sampai `mitra15@bantuin.test` |

---

## Catatan dan Rencana Lanjutan

- Pembayaran **QRIS** dan pencairan dana (**payout**) saat ini masih berupa simulasi alur transaksi dengan validasi saldo atomik di PostgreSQL, belum terhubung ke payment gateway pihak ketiga.
- Fitur **Bookmark Mitra** (`BookmarkUseCase`) saat ini disimpan secara in-memory dan direncanakan untuk dipindahkan ke tabel Supabase/Room agar bertahan saat aplikasi ditutup paksa.
- Sinkronisasi status pesanan dan chat berjalan melalui **Supabase Realtime** saat aplikasi aktif; integrasi push notification (FCM) belum diterapkan.
- Filter jarak matchmaking saat ini masih dilakukan di sisi klien dengan pusat default Kota Malang (`-7.9797, 112.6304`). Untuk skala multi-kota dan ribuan mitra, filtering dapat dipindahkan ke PostGIS atau query bounding box di PostgreSQL.
