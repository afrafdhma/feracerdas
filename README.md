# KirimCerdas

Platform logistik terpadu untuk manajemen pesanan, stok gudang, optimasi rute pengiriman, dan analitik KPI operasional.

Integrated logistics platform for order management, warehouse inventory, delivery route optimization, and operational KPI analytics.

---

## Arsitektur / Architecture

```mermaid
flowchart LR
    Web["Web Dashboard<br/>(HTML / ES Modules / Leaflet)"] --> API["Go API<br/>:8080"]
    API --> DB[("PostgreSQL 16<br/>db/001..003_up.sql")]
    API --> OPT["Rust Optimizer<br/>:8081 (/optimize)"]
    API --> ANA["Python Analytics<br/>:8082 (/kpi)"]
    ANA --> DB
```

| Komponen / Component | Bahasa / Stack | Tugas / Responsibility |
| --- | --- | --- |
| `api/` | Go 1.24+ (`net/http`, `lib/pq`) | Auth/RBAC (`admin`, `dispatcher`, `kurir`), CRUD master, pesanan & reservasi stok atomik, proxy optimizer & analitik, penyajian dashboard |
| `optimizer/` | Rust stable (`tiny_http`, `serde`) | Perhitungan jarak, heuristik VRP berkapasitas & jendela waktu, perbaikan 2-opt & relocate |
| `analytics/` | Python 3.11+ (`psycopg`) | EDA, peramalan permintaan (Holt), persediaan, keterlambatan, dan laporan KPI 7 hari |
| `db/` | PostgreSQL 16 | Skema & migrasi naik/turun (`001`–`003`), uji migrasi, uji Compose, uji E2E |
| `web/` | HTML/CSS/JS + Leaflet | Login, operasional, peta rute, dan analitik KPI tanpa build step |

---

## Cara Menjalankan Demo (Bahasa Indonesia)

### Opsi 1: Docker Compose (Disarankan)

Prasyarat: Docker Engine (Linux containers) dan Docker Compose v2.

```bash
export POSTGRES_PASSWORD="ganti-dengan-password-kuat"
docker compose up -d --build --wait
```

Buat akun admin pertama:

```bash
docker compose exec -e KC_PASSWORD="password-minimal-12-karakter" api /api create-user admin admin
```

Buka dashboard di `http://localhost:8080`, lalu masuk dengan username `admin` dan password di atas.

Untuk menghentikan tanpa menghapus data:

```bash
docker compose down
```

### Opsi 2: Menjalankan Lokal (Tanpa Docker)

Prasyarat: Go 1.24+, Rust stable, Python 3.11+ (`psycopg[binary]`), Node.js 20+, GNU Make (`mingw32-make` di Windows), dan PostgreSQL 16.

```bash
# 1. Build semua layanan
make build

# 2. Jalankan migrasi secara berurutan pada database kosong
psql "$DATABASE_URL" -f db/001_up.sql
psql "$DATABASE_URL" -f db/002_up.sql
psql "$DATABASE_URL" -f db/003_up.sql

# 3. Buat akun admin
KC_PASSWORD="password-minimal-12-karakter" ./.dist/kirimcerdas-api create-user admin admin

# 4. Jalankan ketiga layanan di terminal terpisah
./optimizer/target/debug/kirimcerdas-optimizer
python analytics/server.py
WEB_DIR=./web ./.dist/kirimcerdas-api
```

Variabel environment opsional untuk mengganti alamat/port:
- `API_ADDR` (default `:8080`)
- `OPTIMIZER_ADDR` (default `127.0.0.1:8081`) dan `OPTIMIZER_URL` (default `http://127.0.0.1:8081/optimize`)
- `ANALYTICS_HOST` (default `127.0.0.1`), `ANALYTICS_PORT` (default `8082`), dan `ANALYTICS_URL` (default `http://127.0.0.1:8082/kpi`)

### Menjalankan Seluruh Pengujian

Dengan PostgreSQL aktif dan `DATABASE_URL` (serta variabel `PG*`) terpasang:

```bash
make build test
```

Rangkaian `make test` mencakup:
- `go test ./...` di `api/` (auth/RBAC, CRUD master, transisi pengiriman, reservasi stok konkuren, optimizer/analytics proxy, keamanan)
- `cargo test --all-targets --offline` di `optimizer/` (jarak, kapasitas ganda, jendela waktu & 2-opt/relocate, benchmark kecil)
- `python -m unittest discover -s analytics` (domain, generator, EDA, peramalan, persediaan, keterlambatan, KPI)
- `node --test web/test.mjs` (unit test modul UI & peta)
- `python db/test_migrations.py` (verifikasi migrasi `001`–`003` naik dan turun)
- `python db/test_e2e.py` (uji end-to-end: buat gudang/pelanggan/produk/kendaraan/stok/pesanan -> optimasi rute -> kirim -> terima -> verifikasi KPI di `/api/analytics`)

---

## Quick Start Demo (English)

### Option 1: Docker Compose (Recommended)

Requirements: Docker Engine (Linux containers) and Docker Compose v2.

```bash
export POSTGRES_PASSWORD="replace-with-a-strong-password"
docker compose up -d --build --wait
docker compose exec -e KC_PASSWORD="minimum-12-char-password" api /api create-user admin admin
```

Open `http://localhost:8080` and sign in as `admin`. Stop with `docker compose down`.

### Option 2: Local (Without Docker)

Requirements: Go 1.24+, Rust stable, Python 3.11+ with `psycopg[binary]`, Node.js 20+, GNU Make (`mingw32-make` on Windows), and PostgreSQL 16.

```bash
make build
psql "$DATABASE_URL" -f db/001_up.sql -f db/002_up.sql -f db/003_up.sql
KC_PASSWORD="minimum-12-char-password" ./.dist/kirimcerdas-api create-user admin admin
```

Run `./optimizer/target/debug/kirimcerdas-optimizer`, `python analytics/server.py`, and `WEB_DIR=./web ./.dist/kirimcerdas-api` in separate terminals, then visit `http://localhost:8080`.

To run all checks including the isolated end-to-end flow:

```bash
make build test
```

---

## Status Pengujian & Keterbatasan / Verification & Limitations

**Diverifikasi lokal pada build ini:**
- `go vet ./...` dan `cargo fmt --check`: lulus.
- `compose.yaml`: validasi konfigurasi lulus (`docker compose config -q`).
- `make build test`: lulus seluruhnya (API Go, Optimizer Rust, Analitik Python, Web Node.js, migrasi PostgreSQL, dan E2E).
- `db/test_e2e.py`: lulus otomatis dengan alur penuh `order -> optimize -> dispatch -> delivered -> analytics KPI`.

**Keterbatasan / Known Limitations:**
- Optimizer menggunakan model kecepatan tetap dan waktu layanan nol (belum memakai API lalu lintas waktu nyata).
- Maksimal 200 titik tujuan dan 200 kendaraan per permintaan `/optimize`.
- Peta Leaflet memerlukan akses jaringan untuk memuat tile peta saat ditampilkan di browser.
- Docker daemon tidak tersedia pada mesin Windows tempat build rilis diverifikasi, sehingga build image Docker diuji melalui workflow GitHub Actions (`.github/workflows/ci.yml`), sementara stack Compose tervalidasi secara skema.
- Tangkapan layar aplikasi belum disertakan di repo ini karena verifikasi rilis dijalankan tanpa browser interaktif terhadap instance Docker.

## Dokumentasi Lanjutan / Documentation

Lihat folder [`docs/`](docs/) untuk rincian per tahap:
- [`docs/api.md`](docs/api.md), [`docs/auth.md`](docs/auth.md), [`docs/security.md`](docs/security.md)
- [`docs/database.md`](docs/database.md), [`docs/orders.md`](docs/orders.md), [`docs/stock.md`](docs/stock.md)
- [`docs/routing.md`](docs/routing.md), [`docs/optimizer.md`](docs/optimizer.md), [`docs/benchmark.md`](docs/benchmark.md), [`docs/windows.md`](docs/windows.md)
- [`docs/eda.md`](docs/eda.md), [`docs/forecast.md`](docs/forecast.md), [`docs/inventory.md`](docs/inventory.md), [`docs/delay.md`](docs/delay.md), [`docs/kpi.md`](docs/kpi.md)
- [`docs/web.md`](docs/web.md), [`docs/map.md`](docs/map.md), [`docs/compose.md`](docs/compose.md), [`docs/e2e.md`](docs/e2e.md)
