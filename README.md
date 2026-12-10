# SuryaTrip - Travel & Tour Booking Management System

> **Versi 1.0** | Sistem Pemesanan & Pengelolaan Tur Wisata Indonesia

---

## Ringkasan Produk

**SuryaTrip** adalah platform aplikasi web travel & tour booking modern untuk operator wisata di Indonesia. Aplikasi ini mencakup dua modul utama:
1. **Customer-Facing Portal**: Menjelajahi katalog destinasi eksotis nusantara (Labuan Bajo, Raja Ampat, Bali & Nusa Penida, Bromo & Ijen, Yogyakarta, Danau Toba), memilih jadwal keberangkatan, memeriksa kuota real-time, mengisi data peserta, melakukan reservasi, serta membayar via sandbox payment gateway (QRIS & Virtual Account).
2. **Admin Operations Dashboard**: Mengelola master destinasi, paket wisata, galeri, jadwal keberangkatan (departure batch), kuota kursi, manifes peserta, serta laporan penjualan omzet terverifikasi dengan filter rentang tanggal.

---

## Tech Stack

- **Backend**: Laravel 12 REST API, Laravel Sanctum (Token Auth), SQLite (Local Dev) & PostgreSQL 16 (Docker Production)
- **Frontend**: React 19, Vite, Tailwind CSS v4, Lucide Icons, Canvas Confetti
- **Testing**: PHPUnit / Pest Automated Feature & Unit Tests (12 passing tests, 36 assertions)
- **DevOps**: Docker, Docker Compose, Nginx Alpine, PHP-FPM 8.2

---

## Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    users ||--o{ bookings : "makes"
    users ||--o{ reviews : "writes"
    destinations ||--o{ tour_packages : "contains"
    tour_packages ||--o{ package_images : "has"
    tour_packages ||--o{ itinerary_items : "has"
    tour_packages ||--o{ departures : "schedules"
    tour_packages ||--o{ reviews : "receives"
    departures ||--o{ bookings : "booked_on"
    bookings ||--o{ booking_participants : "includes"
    bookings ||--o{ payments : "paid_via"

    users {
        bigint id PK
        string name
        string email UK
        string password
        string role "admin | customer"
        string phone
        timestamp created_at
    }

    destinations {
        bigint id PK
        string name
        string slug UK
        string location
        string image_url
        string status "active | inactive"
    }

    tour_packages {
        bigint id PK
        bigint destination_id FK
        string name
        string slug UK
        text description
        json highlights
        json inclusions
        json exclusions
        decimal base_price
        int duration_days
        boolean featured
        string status "draft | published | archived"
    }

    package_images {
        bigint id PK
        bigint tour_package_id FK
        string image_path
        string alt_text
        int sort_order
        boolean is_primary
    }

    itinerary_items {
        bigint id PK
        bigint tour_package_id FK
        int day_number
        string title
        text description
        int sort_order
    }

    departures {
        bigint id PK
        bigint tour_package_id FK
        date departure_date
        datetime booking_deadline
        decimal price_per_person
        int capacity
        string status "open | closed | cancelled"
    }

    bookings {
        bigint id PK
        string booking_code UK
        bigint user_id FK
        bigint departure_id FK
        int participants_count
        decimal unit_price_snapshot
        decimal total_amount
        string status "pending_payment | confirmed | cancelled | expired | completed"
        datetime expires_at
        text notes
    }

    booking_participants {
        bigint id PK
        bigint booking_id FK
        string full_name
        string identity_number
        string contact
        date birth_date
        string special_requirements
    }

    payments {
        bigint id PK
        bigint booking_id FK
        string provider
        string provider_reference UK
        decimal amount
        string payment_method
        string status "pending | paid | failed | expired"
        datetime paid_at
        string raw_event_reference
        json payload
    }

    reviews {
        bigint id PK
        bigint user_id FK
        bigint tour_package_id FK
        bigint booking_id FK
        int rating
        text comment
    }
```

---

## Business Rules (Aturan Bisnis & Implementasi)

| Kode | Aturan Bisnis PRD | Implementasi Teknis SuryaTrip |
|---|---|---|
| **BR-01** | Harga dihitung di backend | `BookingService::createBooking` mengalikan `price_per_person` jadwal dengan jumlah peserta; parameter harga dari browser diabaikan. |
| **BR-02** | Kode booking unik | Format `TN-YYYYMMDD-XXXX` yang diuji keunikannya dalam database loop sebelum disimpan. |
| **BR-03** | Otorisasi akses data | `BookingPolicy` memastikan customer hanya dapat membaca dan membatalkan booking miliknya sendiri. |
| **BR-04** | Penguncian konkruensi / Anti Overbooking | Menggunakan transaksi database `DB::transaction()` dan row locking `lockForUpdate()` pada row departure dan bookings aktif. |
| **BR-05** | Masa penahanan kuota | Booking berstatus `pending_payment` menahan kuota selama 2 jam (`expires_at`), setelah itu dilepas jika tidak dibayar. |
| **BR-06** | Verifikasi pembayaran | Status pembayaran hanya berubah menjadi `paid` melalui notifikasi provider webhook atau simulasi sandbox yang terotorisasi. |
| **BR-07** | Idempotensi Webhook | Pemrosesan callback memeriksa status transaksi sebelumnya; webhook duplikat tidak menggandakan update data. |
| **BR-08** | Audit snapshot | Harga satuan snapshot, provider reference, payload provider, dan tanggal transaksi disimpan permanen. |
| **BR-09** | Proteksi expired | Booking berstatus `confirmed` (lunas) tidak dapat diubah menjadi `expired` oleh scheduler keterlambatan. |
| **BR-10** | Integritas data | Paket dengan riwayat pemesanan diproteksi dan diubah menjadi `archived` saat dihapus, bukan di-hard delete. |
| **BR-11** | Laporan omzet akurat | Omzet dihitung murni dari pembayaran dengan status `paid`. |

---

## Panduan Menjalankan Aplikasi (Lokal)

### Prasyarat
- PHP 8.2+ (ekstensi `pdo_sqlite` atau `pdo_pgsql` aktif)
- Composer
- Node.js v18+ dan npm

### Opsi 1: Menjalankan Cepat (Quick Start Windows)
Cukup jalankan script batch di root folder:
```cmd
run-dev.bat
```
Script akan otomatis membuka jendela terminal backend (`php artisan serve`) dan frontend (`npm run dev`).

### Opsi 2: Menjalankan Manual

#### 1. Setup Backend (Laravel)
```bash
cd backend
composer install
php artisan migrate:fresh --seed
php artisan serve --port=8000
```
Backend berjalan di: `http://127.0.0.1:8000`

#### 2. Setup Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Frontend berjalan di: `http://localhost:5173`

---

## Menjalankan dengan Docker

SuryaTrip menyediakan `docker-compose.yml` lengkap dengan PostgreSQL 16, Nginx, PHP-FPM, dan React:
```bash
docker compose up -d --build
```
Setelah container berjalan:
```bash
docker compose exec backend php artisan migrate --seed
```
- Frontend: `http://localhost:5173`
- Backend API via Nginx: `http://localhost:8000/api`
- PostgreSQL: `localhost:5432`

---

## Akun Demo

Akun demo hanya dibuat oleh seeder untuk environment lokal/development.
Tombol 1-click demo login hanya dirender saat `npm run dev`; pada build production
tombol tersebut tidak ditampilkan. Jangan menjalankan seeder demo di environment publik.

---

## Menjalankan Automated Tests

Seluruh skenario pengujian bisnis (Auth, Otorisasi, Kuota, Backend Price Calculation, Idempotensi Webhook) telah diuji dengan automated tests:
```bash
cd backend
php artisan test
```

Hasil pengujian:
```text
PASS  Tests\Unit\ExampleTest
PASS  Tests\Feature\AuthTest
PASS  Tests\Feature\BookingTest
PASS  Tests\Feature\CatalogTest
PASS  Tests\Feature\ExampleTest
PASS  Tests\Feature\PaymentWebhookTest

Tests:    12 passed (36 assertions)
Duration: ~0.76s
```

---

## Dokumentasi Endpoint REST API

### 1. Publik
- `GET /api/destinations` - Daftar destinasi aktif beserta jumlah paket.
- `GET /api/destinations/{slug}` - Detail destinasi beserta paket wisata terkait.
- `GET /api/tour-packages` - Katalog paket wisata (parameter: `q`, `destination`, `duration`, `sort`, `page`).
- `GET /api/tour-packages/featured` - Daftar paket pilihan utama untuk homepage.
- `GET /api/tour-packages/{slug}` - Detail paket, galeri foto, itinerary harian, dan kuota jadwal.
- `POST /api/register` - Pendaftaran akun wisatawan baru.
- `POST /api/login` - Otentikasi dan penerbitan token Bearer Sanctum.
- `POST /api/payments/webhook/{provider}` - Webhook callback penerima notifikasi pembayaran sandbox.
- `POST /api/payments/simulate/{providerReference}` - Simulasi bayar instan untuk demo.

### 2. Customer (Header: `Authorization: Bearer <token>`)
- `POST /api/logout` - Revoke token otentikasi.
- `GET /api/me` - Profil pengguna yang sedang login.
- `PUT /api/me` - Perbarui profil (nama, telepon, kata sandi).
- `GET /api/me/bookings` - Daftar pemesanan milik pengguna yang sedang login.
- `POST /api/bookings` - Membuat pemesanan baru dengan perhitungan harga aman & row locking kuota.
- `GET /api/bookings/{bookingCode}` - Melihat detail booking (dilindungi policy kepemilikan).
- `POST /api/bookings/{bookingCode}/payments` - Memulai sesi sandbox pembayaran QRIS/VA.
- `POST /api/bookings/{bookingCode}/cancel` - Membatalkan reservasi yang belum dibayar.

### 3. Admin (Header: `Authorization: Bearer <token>` & Role: `admin`)
- `GET /api/admin/overview` - Metrik ringkasan KPI, total omzet lunas, dan booking terbaru.
- `GET /api/admin/reports/sales` - Laporan penjualan terverifikasi dengan filter `start_date` dan `end_date`.
- `GET|POST|PUT|DELETE /api/admin/destinations` - Manajemen CRUD destinasi wisata.
- `GET|POST|PUT|DELETE /api/admin/tour-packages` - Manajemen CRUD paket wisata, foto, dan itinerary.
- `GET|POST|PUT|DELETE /api/admin/departures` - Manajemen jadwal dan kuota kursi batch.
- `GET /api/admin/bookings` - Monitoring manifes seluruh booking dengan filter status.
- `PATCH /api/admin/bookings/{id}/status` - Transisi status operasional pemesanan.

---

Copyright 2026 SuryaTrip. Sesuai spesifikasi Product Requirements Document Versi 1.0.
