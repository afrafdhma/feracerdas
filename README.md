# KirimCerdas

Monorepo logistik dengan API Go di `api/`, pustaka optimasi Rust di `optimizer/`, analitik Python di `analytics/`, serta modul dashboard di `web/`.

Gunakan Go 1.22+, Rust stable, Python 3.9+, Node.js 20+ dan GNU Make. Jalankan `make build` dan `make test` dari akar repo. Di Windows, GNU Make dari MinGW bernama `mingw32-make`. Variabel Make `PYTHON` memilih executable Python.

Jalankan `go run .` di direktori api dan akses `http://localhost:8080/health`.
