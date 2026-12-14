# Camera Rental Platform

Platform penyewaan kamera digital, lensa, dan perlengkapan produksi terpadu berbasis web (Customer & Admin SPA), mobile Android, dan REST API dalam satu monorepo.

---

## Preview Aplikasi

### 1. Website Pelanggan (Beranda)
![Preview Beranda Website Pelanggan](docs/images/preview-customer-home.png)

### 2. Katalog Gear (Mirrorless, DSLR, Sinema, Lensa & Aksesoris)
![Preview Katalog Gear](docs/images/preview-customer-catalog.png)

### 3. Dashboard Operasional Admin
![Preview Dashboard Admin](docs/images/preview-admin-dashboard.png)

---

## Fitur Utama

- **Katalog & Filter Real-Time:** Kategori *Kamera Mirrorless*, *Kamera DSLR*, *Kamera Sinema*, *Lensa*, dan *Audio, Lighting & Grip*, lengkap dengan filter brand, pencarian, pengurutan harga, spesifikasi teknis, dan ulasan penyewa.
- **Alur Sewa Terproteksi Login:** Pengunjung wajib masuk atau mendaftar akun sebelum menambahkan ke keranjang atau melanjutkan proses checkout penyewaan.
- **Anti Double-Booking & Lifecycle Lengkap:** Pembuatan booking transaksional, unggah bukti pembayaran & dokumen jaminan (KTP/SIM/Paspor), alokasi unit fisik (serial number), serah-terima, inspeksi pengembalian, denda, dan invoice PDF.
- **Dashboard Operasional Admin:** Ringkasan KPI, grafik pendapatan, antrean verifikasi cepat, manajemen inventaris unit fisik, manajemen booking, laporan transaksi/utilisasi/denda (ekspor CSV), dan pengaturan sistem.
- **Keamanan Backend & Frontend:** Isolasi role (`customer` vs `admin`) berbasis Laravel Sanctum, proteksi IDOR pada seluruh resource milik pengguna, sanitasi CSV formula injection, pembatasan `$fillable` pada model `User`, dan rate limiting endpoint autentikasi.

---

## Struktur Workspace

```text
CameraRental/
├── backend/              # REST API (Laravel 13, PHP 8.3+, Sanctum, Eloquent, Queue, Scheduler)
├── frontend-customer/    # Customer Web SPA (React 19, TypeScript, Vite 8, Tailwind CSS v4)
├── frontend-admin/       # Admin Dashboard SPA (React 19, TypeScript, Vite 8, Tailwind CSS v4)
├── mobile-customer/      # Customer Android App (React Native, Expo, TypeScript)
├── shared/               # Shared TypeScript types & spesifikasi OpenAPI
└── docs/                 # Aset preview aplikasi untuk README
```

---

## Stack Teknologi

| Komponen | Teknologi | Peran |
| --- | --- | --- |
| **Backend** | Laravel 13, PHP 8.3+, REST API | Business logic, state machine, autentikasi Sanctum, PDF invoice |
| **Database** | Supabase PostgreSQL | Relational database dengan exclusion constraints (`btree_gist`) |
| **Storage** | Supabase Storage / Local Private Disk | Penyimpanan katalog publik dan dokumen/bukti transfer privat |
| **Customer Web** | React 19, TypeScript, Vite, Tailwind CSS | Antarmuka web pelanggan |
| **Admin Web** | React 19, TypeScript, Vite, Tailwind CSS | Antarmuka dashboard operasional admin |
| **Mobile App** | React Native, Expo, TypeScript | Antarmuka Android pelanggan |

---

## Menjalankan Proyek Secara Lokal

### 1. Instalasi Dependensi Frontend (Monorepo Root)
```bash
npm install
```

### 2. Jalankan Aplikasi Web & Mobile
```bash
# Website Pelanggan (http://localhost:5173)
npm run dev:customer

# Dashboard Admin (http://localhost:5174)
npm run dev:admin

# Mobile App (Expo)
npm run dev:mobile
```

### 3. Jalankan Backend API (Opsional untuk mode API Live)
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

---

## Akun Demo & Pengujian

### Mode Demo Frontend (Offline / LocalStorage)
| Peran | Email | Kata Sandi |
| --- | --- | --- |
| **User / Pelanggan** | `budi.pratama@example.com` | `Password123#` |
| **Admin / Staf Ops** | `admin.senayan@camerarental.id` | `Password123#` |

### Seeder Database Backend (`php artisan db:seed`)
| Peran | Email | Kata Sandi |
| --- | --- | --- |
| **User / Pelanggan** | `customer@camerarental.local` | `Customer123!` |
| **Admin** | `admin@camerarental.local` | `AdminSecure123!` |
