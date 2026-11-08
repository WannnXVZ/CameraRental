# Camera Rental Platform - Implementation Plan & Phased Task Roadmap

Dokumen ini merupakan rencana implementasi komprehensif berdasarkan analisis mendalam terhadap dokumen `PRD_Camera_Rental.md` v1.0. Rencana ini menetapkan arsitektur teknis, pembagian fase pengembangan, mitigasi risiko, serta daftar tugas terstruktur untuk seluruh ekosistem Camera Rental.

---

## 1. Analisis Ringkas PRD & Arsitektur Sistem

### 1.1 Visi & Komponen Produk
Camera Rental adalah platform terpusat (*greenfield*) untuk penyewaan kamera digital dan perlengkapan fotografi dengan **satu backend API dan satu database terpusat**, melayani tiga antarmuka:
1. **Customer Website (SPA):** React + TypeScript + Vite + Tailwind CSS + shadcn/ui.
2. **Admin Dashboard (SPA):** React + TypeScript + Vite + Tailwind CSS + shadcn/ui (aplikasi & domain terpisah untuk isolasi sesi/keamanan).
3. **Customer Mobile Application:** React Native + Expo (Android-first).
4. **Backend API:** Laravel 13, REST API `/api/v1`, Laravel Sanctum, Eloquent ORM.
5. **Database & Storage:** Supabase PostgreSQL (dengan ekstensi `btree_gist` untuk exclusion constraints) & Supabase Storage (bucket publik untuk katalog, bucket privat untuk dokumen & bukti bayar).

### 1.2 Pilar Teknis Kritis (*Non-Negotiable Architecture*)
* **Anti Double-Booking (Defense in Depth):**
  1. *Application Validation:* Pra-cek ketersediaan per unit aktif (`operational_status = 'active'`).
  2. *Database Transaction & Concurrency Lock:* `SELECT ... FOR UPDATE` pada baris `camera_units` kandidat berurutan ID.
  3. *Exclusion Constraint PostgreSQL:* `EXCLUDE USING gist (camera_unit_id WITH =, rental_period WITH &&) WHERE (released_at IS NULL)` pada tabel `booking_item_units`. Menjamin level kernel database bahwa tidak ada overlap tanggal sewa.
  4. *Idempotency-Key:* Header unik pada `POST /bookings` untuk mencegah duplikasi checkout akibat retry jaringan.
* **Perhitungan Durasi Inclusive (KB-04):**
  * `Total Hari = (Tanggal Selesai - Tanggal Mulai) + 1`.
  * Rentang PostgreSQL: `daterange(start_date, end_date, '[]')`.
* **Immutability & Snapshot Transaksi (DB-06):**
  * Perubahan master data (harga harian, nama produk, alamat, rekening) **tidak boleh** mengubah transaksi lampau.
  * Snapshot harga, nama, alamat, nomor rekening disimpan di `booking_items`, `bookings`, `payments`, dan `invoices`.
* **Pemisahan Autentikasi & Sesi (Solusi Konflik K-01):**
  * Customer Web & Admin Dashboard menggunakan cookie sesi Sanctum SPA. Untuk mencegah tabrakan cookie sesi pada browser yang sama, Admin Dashboard dijalankan pada subdomain/domain terpisah (misal `admin.camerarental.local`) dengan konfigurasi cookie session terisolasi (`session.cookie = 'admin_session'`).
  * Android Mobile menggunakan personal access token Sanctum (`Authorization: Bearer <token>`) yang disimpan di `Expo SecureStore`.
* **Keamanan Dokumen Pribadi (UU PDP & TP-05):**
  * KTP, SIM, dan bukti transfer disimpan di bucket privat Supabase Storage.
  * Tidak ada URL publik langsung; akses hanya via signed URL berumur pendek (maks 5 menit) yang dihasilkan oleh backend Laravel, dan setiap akses admin dicatat dalam `audit_logs`.

---

## 2. Analisis Konflik PRD & Rekomendasi Solusi

| ID Temuan | Masalah di PRD | Rekomendasi Solusi Implementasi |
|---|---|---|
| **K-01** | Potensi tabrakan cookie sesi Sanctum antara Web Customer & Admin | Pisahkan origin frontend: `web.` dan `admin.`. Bedakan konfigurasi nama cookie sesi Laravel atau pisahkan guard admin. |
| **K-02** | Fitur ulasan & info serah-terima belum eksplisit di modul Android | Implementasikan `FR-AND-23` (ulasan) & `FR-AND-24` (info serah-terima) demi paritas fitur dengan web. |
| **K-03** | Status pengembalian (*returns*) belum terstandardisasi | Gunakan enum: `pending` (menunggu fisik), `inspecting` (pemeriksaan fisik/kondisi), `completed` (pemeriksaan tuntas). |
| **K-04** | Status pembayaran `refunded` belum memiliki aturan detail | Sediakan field pencatatan refund (`refund_amount`, `refund_note`, `refunded_at`) namun aksi refund dibatasi hanya oleh aksi manual admin setelah persetujuan tertulis. |
| **K-05** | Status booking untuk pembatalan operasional (kamera rusak pra-sewa) | Gunakan status `cancelled` dengan wajib mengisi `cancel_reason` dan `cancelled_by` (audit log). |
| **K-06** | Tabel awal PRD kurang untuk operasional lengkap | Tambahkan tabel terencana: `fulfillments`, `carts`, `cart_items`, `camera_specifications`, `unit_maintenances`, `settings`, `audit_logs`, `device_tokens`. |
| **K-07** | Pembayaran parsial/DP | Batasi 1 pembayaran lunas per booking untuk MVP sesuai `KB-01`. |
| **K-10** | Risiko penahanan unit (*hold stock*) saat `pending_payment` | Terapkan batas waktu kedaluwarsa ketat (default 24 jam atau H-1 sewa, diatur via `settings`) dan scheduler pembatalan otomatis per menit (`JOB-01`). |

---

## 3. Peta Jalan Pengembangan (Implementation Phases)

```mermaid
flowchart TD
    P0["Fase 0: Struktur Folder & File (Scaffolding Monorepo)"] --> P1["Fase 1: Fondasi Tooling & Konfigurasi Lingkungan"]
    P1 --> P2["Fase 2: Database Schema & Laravel Migrations"]
    P2 --> P3["Fase 3: Autentikasi, Otorisasi & Manajemen Profil"]
    P3 --> P4["Fase 4: Modul Katalog, Inventaris Unit & Ketersediaan"]
    P4 --> P5["Fase 5: Keranjang & Engine Booking (Anti Double-Booking)"]
    P5 --> P6["Fase 6: Pembayaran Manual & Verifikasi Dokumen Jaminan"]
    P6 --> P7["Fase 7: Serah-Terima (Pickup & Delivery)"]
    P7 --> P8["Fase 8: Pengembalian, Pemeriksaan Kondisi & Denda"]
    P8 --> P9["Fase 9: Invoicing PDF, Review & Rating"]
    P9 --> P10["Fase 10: Notifikasi (Push/Email/In-App) & Background Jobs"]
    P10 --> P11["Fase 11: Admin Analytics, Laporan & System Settings"]
    P11 --> P12["Fase 12: Customer Website SPA (React + Tailwind)"]
    P12 --> P13["Fase 13: Admin Dashboard SPA (React + Tailwind)"]
    P13 --> P14["Fase 14: Customer Mobile App (React Native Expo)"]
    P14 --> P15["Fase 15: Integrasi End-to-End, Concurrency & Security Testing"]
    P15 --> P16["Fase 16: Deployment, CI/CD Pipeline & Monitoring"]
```

---

## 4. Daftar Rinci Tugas per Fase

### Fase 0: Struktur Folder & File (Scaffolding Monorepo) - *SEDANG DIKERJAKAN*
- [x] Inisialisasi struktur workspace `CameraRental` di `c:\Antigravity\Project\CameraRenrtal\CameraRental`.
- [x] Pembuatan direktori terpisah:
  - `backend/` (Laravel 13 API REST)
  - `frontend-customer/` (React Vite Tailwind SPA untuk Pelanggan)
  - `frontend-admin/` (React Vite Tailwind SPA untuk Admin Dashboard)
  - `mobile-customer/` (React Native Expo untuk Android)
  - `shared/` (Tipe TypeScript bersama, skema OpenAPI, DTO contracts)
  - `docs/` (Dokumentasi arsitektur, ERD, ADR, API specs)
- [x] Setup `.gitignore` monorepo komprehensif (PHP, Node, Expo, Environment secrets).
- [x] Dokumentasi README untuk root dan masing-masing sub-proyek.

### Fase 1: Fondasi Tooling & Konfigurasi Lingkungan - *SELESAI*
- [x] Setup runtime PHP 8.3+ / Composer dan inisialisasi skeleton Laravel 13 di `backend/`.
- [x] Setup Node.js workspace, Vite + React + TypeScript di `frontend-customer/` dan `frontend-admin/`.
- [x] Inisialisasi proyek Expo di `mobile-customer/`.
- [x] Setup file konfigurasi environment (`.env.example`) untuk masing-masing modul.
- [x] Konfigurasi koneksi Supabase (PostgreSQL & Storage S3-compatible).
- [x] Setup linter & formatter (Laravel Pint / PHPStan, ESLint, Prettier).

### Fase 2: Database Schema & Laravel Migrations - *SELESAI*
- [x] Migrasi pengaktifan ekstensi PostgreSQL: `btree_gist`, `citext`, `uuid-ossp`.
- [x] Migrasi tabel identitas & pengguna: `users`, `addresses`, `personal_access_tokens`, `sessions`.
- [x] Migrasi tabel katalog & inventaris: `categories`, `cameras`, `camera_images`, `camera_specifications`, `camera_units`, `unit_maintenances`.
- [x] Migrasi tabel booking & exclusion constraint:
  - `bookings` (dengan denormalisasi rentang & status)
  - `booking_items` (dengan generated column `total_days`)
  - `booking_item_units` (dengan `daterange` dan `EXCLUDE USING gist`)
  - `booking_status_histories`.
- [x] Migrasi tabel verifikasi & keuangan:
  - `guarantee_document_types`, `booking_documents`
  - `payment_methods`, `payments`, `payment_proofs`
  - `invoices`, `penalties`.
- [x] Migrasi tabel operasional & interaksi:
  - `fulfillments`, `returns`, `return_items`, `reviews`, `carts`, `cart_items`.
- [x] Migrasi tabel sistem & pelacakan: `notifications`, `device_tokens`, `settings`, `audit_logs`, `jobs`, `failed_jobs`.
- [x] Pembuatan Database Seeders untuk default role admin, kategori awal, jenis dokumen jaminan, metode pembayaran, dan default settings.

### Fase 3: Backend Authentication, Authorization & User Profile Core - *SELESAI*
- [x] Setup Laravel Sanctum untuk SPA Session (Web Customer & Admin) dan Bearer Token (Mobile).
- [x] Implementasi Form Requests & Controllers:
  - `API-AUTH-01` Register Pelanggan
  - `API-AUTH-02` Login Pelanggan (Web Cookie)
  - `API-AUTH-03` Login Android (Sanctum Token)
  - `API-AUTH-04` Logout & token revocation
  - `API-AUTH-05` Endpoint `/auth/me`
  - `API-AUTH-06..08` Forgot password, reset password & change password
  - `API-AUTH-11..13` Dedicated Admin Login, Logout & Me
- [x] Implementasi Middleware `role:admin` dan `role:customer`.
- [x] CRUD Alamat Pelanggan (`API-ADR-01..06`) dengan jaminan 1 alamat utama aktif.
- [x] Pengelolaan device token push notification (`API-PRF-03..04`).
- [x] Automated Feature Testing (18 tests, 55 assertions: `AuthTest`, `AddressTest`, `ProfileTest`).

### Fase 4: Modul Katalog, Inventaris & Ketersediaan - *SELESAI*
- [x] Public Catalog API: `GET /cameras`, detail kamera dengan slug, filter kategori/merek/harga/tanggal (`API-CAT-01..04`, `API-CTG-01..03`).
- [x] Engine Pemeriksaan Ketersediaan (`API-AVL-01..03`):
  - Perhitungan ketersediaan berbasis `camera_units` berstatus `active` via `AvailabilityService`.
  - Memfilter unit yang sedang dialokasikan (`booking_item_units` dengan `released_at IS NULL` dan overlap tanggal) atau dalam perawatan (`unit_maintenances`).
- [x] Admin Inventory API (`API-AIV-01..20`):
  - CRUD Kategori
  - CRUD Kamera, upload multi-gambar, manajemen spesifikasi
  - CRUD Unit Fisik (`unit_code`), riwayat unit, penjadwalan perawatan.
- [x] Automated Feature Testing (11 tests, 45 assertions: `CatalogTest`, `AdminInventoryTest`). Total backend test suite: 29 tests, 100 assertions passing.

### Fase 5: Keranjang & Engine Booking (Anti Double-Booking) - *SELESAI*
- [x] API Keranjang tersimpan di server (`API-CRT-01..05`).
- [x] Endpoint Preview Perhitungan Harga (`API-BKG-01`).
- [x] **Core Transactional Checkout (`API-BKG-02`):**
  - Implementasi validasi input & verifikasi `Idempotency-Key`.
  - Mulai Database Transaction (`DB::transaction`).
  - `SELECT FOR UPDATE` unit kandidat dengan sorting stabil untuk mencegah deadlock.
  - Rollback & HTTP 409 bila stok kurang atau terjadi bentrok.
  - Snapshot harga, nama produk, nomor unit, identitas pelanggan, alamat.
  - Insert atomik ke `bookings`, `booking_items`, `booking_item_units`, `payments`, `booking_status_histories`.
  - Catch Postgres error `23P01` (exclusion violation) sebagai safety net.
- [x] Detail booking & riwayat transaksi pelanggan (`API-BKG-03..05`).
- [x] Pembatalan booking oleh pelanggan (`API-BKG-06`) dengan pelepasan unit fisik seketika.
- [x] Automated Feature Testing (CartTest & BookingTest).

### Fase 6: Pembayaran Manual & Verifikasi Dokumen Jaminan - *SELESAI*
- [x] Master data metode pembayaran & jenis dokumen jaminan publik (`GET /payment-methods`, `GET /guarantee-document-types`).
- [x] Layanan upload dokumen jaminan pelanggan (`API-DOC-01..04`) dengan sanitasi MIME dan SHA-256 hash.
- [x] Layanan upload bukti pembayaran (`API-PAY-01..04`) dengan auto-transisi status booking ke `pending_verification`.
- [x] Admin Document Verification workflow (`API-ABK-10..13`):
  - Review dokumen jaminan, terima/tolak dengan alasan wajib.
- [x] Admin Payment Verification workflow (`API-APY-05..10`):
  - Review bukti transfer dan approval nominal.
  - **Auto-transisi status booking ke `confirmed`** secara atomik ketika pembayaran `verified` dan seluruh dokumen jaminan wajib `verified`.
- [x] Automated Feature Testing (`PaymentAndDocumentTest`). Total backend test suite: 40 tests, 148 assertions passing.

### Fase 7: Serah-Terima (Pickup & Delivery) - *SELESAI*
- [x] Manajemen Fulfillment (`API-BKG-07`, `API-ABK-06`):
  - Penjadwalan serah-terima (pickup counter vs delivery kurir).
  - Penugasan kurir dan pencatatan snapshot alamat delivery.
- [x] Operasional Handover (`API-ABK-04..05`):
  - Opsi penukaran unit fisik pengganti sejenis sebelum serah-terima dengan validasi ketersediaan dan pencatatan status history (`API-ABK-04`).
  - Konfirmasi serah-terima fisik, pencatatan kondisi awal, upload bukti serah-terima, dan transisi booking dari `confirmed` ke `ongoing` (`API-ABK-05`).
- [x] Automated Feature Testing (`HandoverTest`).

### Fase 8: Pengembalian, Pemeriksaan Kondisi & Denda - *SELESAI*
- [x] Alur Pengembalian Barang (`API-ARN-01..03`):
  - Pencatatan penerimaan fisik barang di counter/kurir.
  - Transisi status pengembalian ke `inspecting`.
- [x] Pemeriksaan Kondisi Unit (`API-ARN-04..06`):
  - Formulir inspeksi fisik per unit (kondisi: `good`, `damaged`, `lost`).
  - Perhitungan otomatis hari keterlambatan (`late_days = ceil(diff/24)`).
  - Pembaruan otomatis status operasional unit fisik menjadi `damaged` atau `lost`.
  - Pelepasan alokasi unit fisik (`released_at = now()`) dan transisi booking ke `completed` setelah seluruh unit tuntas diinspeksi.
- [x] Manajemen Denda (`API-ARN-07..11`):
  - Pembuatan denda otomatis (keterlambatan, kerusakan, kehilangan).
  - Manajemen status denda oleh admin (`unpaid`, `paid`, `waived`).
- [x] Automated Feature Testing (`ReturnAndPenaltyTest`). Total backend test suite: 54 tests, 208 assertions passing.

### Fase 9: Invoicing PDF, Review & Rating - *SELESAI*
- [x] Invoicing Engine (`API-INV-01..03`, `API-APY-11..14`):
  - Penomoran invoice sekuensial unik format `INV/YYYY/MM/XXXX`.
  - Snapshot detail item sewa, alamat, biaya kirim, tagihan denda, dan total akhir.
  - Background Job generate PDF invoice dengan template Blade dan DomPDF (`GenerateInvoicePdfJob`).
  - Unduh PDF invoice untuk pelanggan dan admin.
  - Fitur pembatalan (*void invoice*) dengan pencatatan alasan wajib.
- [x] Modul Ulasan Pelanggan (`API-REV-01..03`, `API-ARN-12..13`):
  - Endpoint publik ulasan per kamera beserta agregasi rating rata-rata (`API-REV-01`).
  - Pembuatan ulasan rating 1-5 bintang & komentar per item booking berstatus `completed` (`API-REV-02`).
  - Riwayat ulasan pelanggan (`API-REV-03`).
  - Moderasi visibilitas ulasan oleh admin (`API-ARN-12..13`).
- [x] Automated Feature Testing (`InvoiceAndReviewTest`).

### Fase 10: Notifikasi (Push/Email/In-App) & Background Jobs - *SELESAI*
- [x] In-App Notification System berbasis tabel `notifications` (`API-NTF-01..04`):
  - Daftar notifikasi pelanggan paginated dengan filter unread (`API-NTF-01`).
  - Counter badge notifikasi belum dibaca (`API-NTF-02`).
  - Tandai satu notifikasi telah dibaca (`API-NTF-03`).
  - Tandai seluruh notifikasi telah dibaca (`API-NTF-04`).
- [x] Email Transaksional & Expo Push Notification:
  - Notifikasi Booking Dibuat (`BookingCreatedNotification`).
  - Notifikasi Pembayaran Terverifikasi (`PaymentVerifiedNotification`).
  - Notifikasi Pembayaran Ditolak (`PaymentRejectedNotification`).
  - Notifikasi Dokumen Ditolak (`DocumentRejectedNotification`).
  - Notifikasi Booking Terkonfirmasi (`BookingConfirmedNotification`).
  - Notifikasi Invoice Diterbitkan (`InvoiceIssuedNotification`).
  - Service pengiriman Expo Push Notification untuk mobile Android (`ExpoPushService`).
- [x] Implementasi Scheduler Jobs (Cron Console Commands):
  - `JOB-01`: Auto-expire booking `pending_payment` lewat `expires_at` dan pelepasan alokasi unit fisik (`booking:expire-pending`).
  - `JOB-02`: Pengingat batas waktu pembayaran untuk booking yang mendekati batas expired (`booking:remind-payment`).
  - `JOB-03`: Pengingat jadwal serah-terima unit H-1 dan Hari H (`booking:remind-handover`).
  - `JOB-04`: Pengingat batas pengembalian dan deteksi keterlambatan pesanan ongoing (`booking:check-overdue`).
  - `JOB-05`: Pembersihan device tokens usang (> 90 hari) dan file sementara (`system:cleanup`).
  - Pendaftaran jadwal cron di `routes/console.php`.
- [x] Automated Feature Testing (`NotificationAndJobsTest`). Total backend test suite: 65 tests, 269 assertions passing.

### Fase 11: Admin Analytics, Laporan & System Settings - *SELESAI*
- [x] Dashboard KPI metrics & chart aggregation (`API-ADS-01..03`):
  - Ringkasan metrik KPI dashboard (pendapatan all-time/bulan ini/hari ini, sewa aktif, antrean verifikasi bukti bayar & dokumen, jatuh tempo pengembalian hari ini, tingkat utilisasi unit) (`API-ADS-01`).
  - Agregasi grafik pendapatan timeseries harian/mingguan/bulanan (`API-ADS-02`).
  - Kamera paling populer dan rincian status unit inventaris fisik (`API-ADS-03`).
- [x] Laporan Transaksi, Pendapatan, Utilisasi Unit, dan Denda (`API-RPT-01..08`):
  - Laporan transaksi paginated dengan filter tanggal, status, & metode fulfillment (`API-RPT-01`) beserta ekspor CSV (`API-RPT-02`).
  - Laporan pendapatan kotor & bersih dengan rincian subtotal, biaya kirim, dan denda (`API-RPT-03`) beserta ekspor CSV (`API-RPT-04`).
  - Laporan utilisasi unit per model kamera (`API-RPT-05`) beserta ekspor CSV (`API-RPT-06`).
  - Laporan denda per kategori keterlambatan, kerusakan, kehilangan (`API-RPT-07`) beserta ekspor CSV (`API-RPT-08`).
- [x] Pengaturan Sistem dinamis (`API-SET-01..02`):
  - Model `Setting` dengan pembacaan dan pembaruan pengaturan operasional toko, batas waktu pembayaran, toleransi denda, persentase deposit, dan jam operasional.
- [x] Health check endpoint (`API-SET-03`):
  - Endpoint publik `/api/v1/health` untuk memantau konektivitas database, storage lokal, dan cache.
- [x] Automated Feature Testing (`AdminAnalyticsAndSettingsTest`). Total backend test suite: 70 tests, 322 assertions passing.

### Fase 12: Customer Website SPA (React + Tailwind) - *SELESAI*
- [x] Setup UI layout (Industrial-Optical Precision dark aesthetic, Magnesium Obsidian `#0F1115`, Studio Carbon `#181B20`, Mount Amber accent `#E85D04`), Tailwind CSS v4, accessible cursors, focus rings, dan state-driven SPA routing dengan sinkronisasi URL hash.
- [x] Halaman Publik: Landing page interaktif (`HomePage`), Katalog (`CatalogPage`) dengan pencarian real-time, filter brand & kategori, Detail Kamera (`CameraDetailPage`) dengan galeri foto, spesifikasi tabular, checklist kit bodi/baterai/charger, kalkulator durasi sewa inklusif otomatis, dan verified reviews.
- [x] Halaman Autentikasi: Modal dialog Login & Register terintegrasi (`AuthModal`) dengan `AuthContext`.
- [x] Halaman Transaksi: Keranjang slide-over (`CartDrawer`) dengan quantity modifier & subtotal, Multi-step Checkout (`CheckoutPage`) dengan identitas NIK KTP, opsi serah terima Toko Senayan vs Kurir Rental Jabodetabek, dan pilihan Virtual Account/QRIS, serta Halaman Instruksi Pembayaran (`PaymentInstructionPage`) dengan countdown timer 3 jam, salin nomor rekening, form unggah struk transfer, dan unggah dokumen jaminan KTP/SIM/Paspor.
- [x] Halaman Pelanggan: Daftar Pesanan & Riwayat Sewa (`OrdersPage`) dengan filter tab multi-status, Detail Tracking Booking (`OrderDetailPage`) dengan 5-stage timeline visual stepper, rincian nomor serial unit fisik (`CAM-SNY-A7M4-02`), modal cetak invoice resmi berstempel lunas, form ulasan & rating bintang, serta Profil Akun (`ProfilePage`) dengan status verifikasi identitas dan buku alamat pengiriman kurir.
- [x] Halaman Informasi & Legal: Panduan Alur Sewa (`HowItWorksPage`) dan Syarat & Ketentuan resmi (`TermsPage`).
- [x] Quality & Verifikasi: 0 TypeScript / Vite build errors (`npm run build:customer` 987ms), 100% Prettier formatted, dan seluruh 70 backend feature test passing (322 assertions).

### Fase 13: Admin Dashboard SPA (React + Tailwind) - *SELESAI*
- [x] Setup Dashboard layout (Dark Obsidian `#0B0D10`, Studio Carbon `#14171D`, Mount Amber `#E85D04`), sidebar navigation responsif dengan badge counter tugas, top header dengan live health status pill, dan `AdminAuthContext` authentication guard.
- [x] Antrean Kerja Cepat (*Action Required Task Queue*): 4-tab actionable work center untuk bukti bayar pending, verifikasi dokumen jaminan KTP/SIM, serah terima/antar hari ini, dan pengembalian jatuh tempo hari ini (`ActionQueuePage`).
- [x] Manajemen Transaksi & Verifikasi Interaktif:
  - Modal verifikasi bukti transfer (`PaymentVerificationModal`) dengan zoomable lightbox struk dan pencocokan nominal otomatis.
  - Modal verifikasi dokumen jaminan identitas (`DocumentVerificationModal`) dengan alasan penolakan wajib.
  - Modal tukar unit fisik kamera kandidat (`UnitSwapModal`) antar nomor seri model yang sama tanpa bentrok.
  - Tabel transaksi lengkap dengan pencarian real-time dan drawer detail tagihan (`BookingsManagementPage`).
- [x] Manajemen Inventaris & Unit Fisik: Tabel bodi kamera, inventaris nomor seri fisik individual (`CAM-SNY-A7M4-01`), status switcher instan (`available`, `in_use`, `maintenance`, `retired`), dan modal registrasi unit fisik baru (`InventoryPage`).
- [x] Operasional Meja Serah-Terima & Pengembalian: Front-desk operational station (`HandoverReturnsPage`) dengan checklist uji kebersihan sensor di depan pelanggan, modal inspeksi fisik unit pengembalian (`ReturnInspectionModal`) beserta kalkulasi otomatis denda keterlambatan per jam dan denda kerusakan.
- [x] Laporan & Pengaturan: Chart histogram pendapatan 7 hari, tabel kamera paling populer, pratinjau data laporan 4 kategori dengan 1-click ekspor CSV (`ReportsPage`), serta formulir parameter dinamis batas waktu pembayaran, toleransi denda, dan profil toko (`SettingsPage`).
- [x] Quality & Verifikasi: 0 TypeScript / Vite build errors (`npm run build:admin` 807ms), 100% Prettier clean formatting, dan dev server aktif di port 5174.

### Fase 14: Customer Mobile App (React Native Expo) - *SELESAI*
- [x] Setup Mobile Shell & Theme: Desain Industrial-Optical Precision konsisten (Obsidian `#0F1115`, Card `#14171D`, Amber `#E85D04`, Emerald `#10B981`), touch targets nyaman (>=44x44px), status bar light, dan safe area aware layout.
- [x] State Management & Konteks: `AuthProvider` (demo switcher, status verifikasi KTP, profil pelanggan) dan `CartProvider` (multi-item gear, kalkulator durasi hari sewa inklusif otomatis, item count badge).
- [x] 4 Bottom Tab Navigation:
  - `Katalog` (`CatalogScreen`): Filter pills kategori & brand, pencarian real-time, card gear rasio 4:3 dengan highlight harga harian tabular dan spesifikasi ringkas.
  - `Keranjang` (`CartScreen`): Rincian unit sewa, stepper penyesuaian kuantitas, badge durasi tanggal sewa, kalkulasi subtotal otomatis, dan tombol checkout responsif.
  - `Pesanan` (`OrdersScreen`): Filter tabs multi-status (Semua, Menunggu Bayar, Aktif / Berjalan, Selesai), card pesanan dengan badge status semantik, nomor unit fisik teralokasi, dan aksi cepat bayar / tracking.
  - `Profil` (`ProfileScreen`): Kartu identitas pelanggan, badge KTP Terverifikasi, kontak operasional counter Senayan, syarat & ketentuan sewa kamera, dan tombol WhatsApp CS responsif.
- [x] Modals & Interaktif Transaksi:
  - `CameraDetailModal`: Galeri foto, spesifikasi optik & sensor mendalam, checklist kelengkapan paket unit (baterai, charger, memory, hard case), chip durasi sewa instan (1, 2, 3, 5, 7 hari), dan kalkulator harga live.
  - `CheckoutModal`: Formulir identitas penyewa terenkripsi (NIK KTP 16 digit), opsi penjemputan gratis di counter Senayan vs Pengantaran kurir rental Jabodetabek (Rp 50.000), dan pilihan transfer Bank BCA/Mandiri/QRIS.
  - `PaymentInstructionModal`: Kode booking unik, countdown timer pembayaran 3 jam, salin nomor rekening virtual account 1-klik, simulator upload bukti mutasi transfer, dan simulator upload dokumen jaminan KTP.
  - `OrderDetailModal`: 5-stage timeline visual tracking stepper (Booking Dibuat, Verifikasi Bayar, Siap Diambil, Sedang Digunakan, Selesai Diperiksa), badge nomor seri unit fisik (`CAM-SNY-A7M4-02`), catatan kondisi sensor optik, dan integrasi WhatsApp CS.
  - `AuthModal`: Modal masuk dan daftar baru dengan switch akun demo cepat (Budi Pratama Verified KTP vs Pelanggan Baru).
- [x] Quality & Verifikasi: 0 TypeScript errors (`npx tsc --noEmit`), 100% Prettier formatted, dan keselarasan UI dengan versi Customer Web SPA.

### Fase 15: Integrasi End-to-End, Concurrency & Security Testing - *SELESAI*
- [x] Uji Konkurensi Anti Double-Booking (`ConcurrencyTest` & `ConcurrencyStressTest`):
  - Uji alokasi unit tunggal dengan 20 & 100 concurrent requests paralel: tepat 1 booking berhasil (HTTP 201), seluruh request berlebih ditolak dengan HTTP 409 Conflict tanpa race condition.
  - Verifikasi invariant database: Tepat 1 baris booking dan 1 alokasi fisik aktif di tabel `booking_item_units`.
  - Artisan stress command generator (`php artisan booking:stress-concurrency`).
- [x] Uji Otorisasi & Pencegahan IDOR (`SecurityAndIdorTest`):
  - IDOR Bookings: Customer B tidak dapat membaca atau membatalkan pesanan milik Customer A (scoped query HTTP 403/404).
  - IDOR Invoices: Customer B tidak dapat membaca atau mengunduh PDF tagihan milik Customer A.
  - IDOR Cart: Customer B tidak dapat memodifikasi atau menghapus item keranjang penyewa lain.
  - IDOR Documents & Proofs: Customer B dilarang mengunggah dokumen/bukti transfer ke booking milik orang lain.
  - Privilege Escalation: Customer ditolak dengan HTTP 403 Forbidden saat mengakses seluruh rute internal admin (`/api/v1/admin/*`).
- [x] Uji Rate Limiting Brute-Force (`SecurityAndIdorTest`):
  - Perlindungan rate limiting login & auth via `throttle:auth` (maksimal 5 percobaan gagal per menit). Percobaan ke-6 langsung ditolak dengan HTTP 429 Too Many Requests.
- [x] Uji Transaksi Failure & Database Rollback (`TransactionRollbackTest`):
  - Simulasi error di tengah multi-item checkout (kamera kedua kehabisan unit): transaksi database di-rollback utuh, 0 booking tersisa, 0 item tersisa, dan unit pertama tidak bocor atau terkunci.
  - Pembatalan pesanan melepaskan kembali alokasi unit fisik ke kolam ketersediaan secara bersih.
- [x] Uji Alur Lengkap End-to-End (`EndToEndRentalLifecycleTest`):
  - Verifikasi alur menyeluruh 9 tahap: Guest Register -> Jelajah Katalog & Detail -> Tambah ke Keranjang -> Checkout Multi-hari -> Unggah KTP & Bukti Transfer -> Verifikasi Admin -> Terbit Invoice Lunas -> Serah-Terima Fisik Ongoing -> Pengembalian & Inspeksi Sensor -> Selesai -> Ulasan 5 Bintang Terverifikasi.
- [x] Quality & Verifikasi: Seluruh 82 tests backend (402 assertions) passing 100% dalam 12.23 detik.

### Fase 16: Deployment, CI/CD Pipeline & Monitoring Setup
- [ ] Setup GitHub Actions CI: linting, type-checking, PHPUnit test run, build test.
- [ ] Konfigurasi hosting: Cloudflare Pages / Vercel (Customer Web & Admin Dashboard), Docker container (Laravel API di Cloud VPS/PaaS).
- [ ] Konfigurasi Production Supabase (Database pooler mode, Storage buckets).
- [ ] Setup Worker Queue runner & Systemd Cron Scheduler di server backend.
- [ ] Integrasi Sentry error tracking & logging terpusat.
- [ ] Build & distribusi testing APK Android via Expo EAS.
