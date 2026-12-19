# Security and Code Quality Hardening Log

Log ini mencatat kekurangan yang ditemukan setelah integrasi CMS dan backend.
Dokumen ini bukan laporan insiden; isinya adalah technical debt dan pekerjaan
hardening yang perlu diselesaikan sebelum atau setelah deployment production.

Terakhir diaudit: **24 November 2026**

## Status

- `OPEN` — belum dikerjakan.
- `IN PROGRESS` — sedang dikerjakan.
- `BLOCKED` — menunggu keputusan atau dependency eksternal.
- `DONE` — telah diterapkan dan diverifikasi.

## Baseline yang sudah tersedia

- CORS memakai exact allowlist, tanpa wildcard, dan wajib dikonfigurasi di
  production.
- API memakai Helmet, mematikan `X-Powered-By`, serta memvalidasi request
  dengan whitelist dan penolakan properti asing.
- CMS mengirim access token ke API melalui server-side Bearer authentication.
- Cookie sesi bersifat `HttpOnly`, `SameSite=Strict`, dan `Secure` di production.
- Refresh token dibuat secara acak, disimpan dalam bentuk hash, dirotasi, dan
  dikelompokkan dalam token family.
- Login dan refresh endpoint mempunyai rate limit khusus, dengan global API
  rate limit sebagai fallback.
- CMS mempunyai CSP, HSTS, frame protection, permissions policy, dan kebijakan
  `no-store` untuk dashboard.
- Upload gambar dibatasi 10 MB dan diperiksa berdasarkan file signature.

## P0 — selesaikan sebelum production

### SEC-001 — Atomic refresh-token rotation

- Status: `OPEN`
- Risiko: dua refresh request sah yang berjalan bersamaan dapat dianggap sebagai
  token reuse dan mencabut session family yang baru.
- Lokasi: `apps/api/src/auth/auth.service.ts`
- Rencana:
  - lakukan lookup dan revocation secara atomik dengan database locking atau
    compare-and-swap;
  - tambahkan grace window yang sangat pendek untuk retry request yang sama;
  - pastikan reuse token di luar grace window tetap mencabut seluruh family.
- Kriteria selesai:
  - integration test concurrent refresh lulus;
  - hanya satu token baru yang aktif;
  - concurrent request yang sah tidak menyebabkan logout;
  - replay token lama tetap terdeteksi.

### SEC-002 — Distributed rate limiting dan trusted proxy

- Status: `OPEN`
- Risiko: in-memory limiter bersifat per-instance dan identitas IP dapat salah di
  belakang load balancer/reverse proxy.
- Lokasi: `apps/api/src/app.module.ts`, `apps/api/src/main.ts`
- Rencana:
  - gunakan storage bersama, misalnya Redis;
  - konfigurasi jumlah trusted proxy hop secara eksplisit;
  - gunakan tracker gabungan IP dan normalized email untuk login;
  - pisahkan bucket public API, CMS API, login, refresh, dan upload.
- Kriteria selesai:
  - limit konsisten pada minimal dua instance API;
  - spoofed `X-Forwarded-For` tidak dapat melewati limiter;
  - test menghasilkan HTTP 429 sesuai kebijakan.

### SEC-003 — Perketat konfigurasi JWT

- Status: `OPEN`
- Risiko: algorithm, issuer, dan audience belum dikunci secara eksplisit;
  access token juga tetap valid hingga 15 menit setelah logout.
- Lokasi: `apps/api/src/auth/auth.module.ts`,
  `apps/api/src/auth/jwt-auth.guard.ts`
- Rencana:
  - tetapkan algorithm secara eksplisit;
  - tambahkan dan validasi `issuer`, `audience`, `jti`, dan session ID;
  - putuskan apakah logout harus langsung membatalkan access token;
  - bila ya, periksa status session di guard atau gunakan token version.
- Kriteria selesai:
  - token dengan algorithm/issuer/audience yang salah ditolak;
  - test expiry dan clock tolerance tersedia;
  - perilaku logout terdokumentasi dan teruji.

### DEP-001 — Selesaikan advisory dependency Prisma

- Status: `OPEN`
- Temuan audit: tiga entri severity `high` melalui `effect@3.20.0`,
  `@prisma/config@7.10.1`, dan `prisma@7.10.1` terkait ReDoS pada schema
  template-literal.
- Catatan: jalur yang ditemukan terutama digunakan oleh tooling/configuration
  Prisma, tetapi tetap harus diselesaikan. Jangan melakukan downgrade otomatis
  tanpa menguji kompatibilitas Prisma Client, schema, migration, seed, dan build.
- Kriteria selesai:
  - versi aman yang kompatibel telah dipasang;
  - `npm audit --omit=dev` tidak lagi melaporkan temuan tersebut, atau ada risk
    acceptance tertulis dengan alasan dan tanggal kedaluwarsa;
  - generate, migration validation, test, dan build lulus.

## P1 — hardening penting

### TEST-001 — Tambahkan integration dan security test

- Status: `OPEN`
- Cakupan minimum:
  - login berhasil/gagal dan constant-time dummy hash path;
  - refresh, rotation, reuse, concurrency, expiry, dan logout;
  - authorization untuk seluruh endpoint `/api/admin/*`;
  - draft project tidak muncul pada public API;
  - CRUD project, practice, homepage, media, dan settings;
  - validation error, rate limiting, CORS, upload size, dan invalid file magic.
- Kriteria selesai: test berjalan di CI menggunakan database terisolasi dan
  tidak bergantung pada layanan ImageKit production.

### DRY-001 — Satukan pengelolaan session CMS

- Status: `OPEN`
- Masalah: nama cookie, tipe token, cookie options, dan refresh logic tersebar di
  `apps/admin/lib/api.ts`, `apps/admin/lib/auth.ts`, dan `apps/admin/proxy.ts`.
- Rencana:
  - buat modul session murni yang aman digunakan proxy dan server runtime;
  - pusatkan nama cookie, tipe payload, expiry, dan cookie options;
  - sediakan satu fungsi refresh/rotation dan satu fungsi clear session.
- Kriteria selesai: tidak ada deklarasi session yang diduplikasi dan seluruh
  login, refresh, request retry, serta logout tetap lulus test.

### DRY-002 — Gunakan kontrak API yang dihasilkan atau dibagikan

- Status: `OPEN`
- Masalah: tipe response CMS ditulis manual dan dapat berbeda dari DTO/backend.
- Rencana: hasilkan client TypeScript dari OpenAPI atau pindahkan schema kontrak
  yang aman ke package shared.
- Kriteria selesai: perubahan kontrak backend menyebabkan compile-time failure
  pada CMS bila belum diadaptasi.

### QUAL-001 — Tambahkan linter dan formatter backend

- Status: `OPEN`
- Masalah: perintah `lint` backend saat ini hanya menjalankan Prisma generate dan
  TypeScript type-check.
- Rencana: gunakan ESLint atau Biome untuk formatting, unsafe casts, floating
  promises, import ordering, dan batas kompleksitas.
- Kriteria selesai: lint API berjalan di root `npm run lint` dan CI.

### SEC-004 — Evaluasi CSRF defense-in-depth

- Status: `OPEN`
- Kondisi saat ini: risiko CSRF klasik rendah karena browser tidak mengirim cookie
  langsung ke API, CORS tidak memakai credentials, Server Actions memvalidasi
  origin, dan cookie memakai `SameSite=Strict`.
- Rencana:
  - dokumentasikan batas arsitektur tersebut;
  - konfigurasikan allowed origin Server Actions jika deployment memakai reverse
    proxy atau domain tambahan;
  - pertimbangkan token CSRF eksplisit untuk aksi publish/delete berisiko tinggi;
  - audit ulang jika API mulai menerima cookie authentication atau
    `credentials: true`.
- Kriteria selesai: threat model dan test cross-origin tersedia.

### SEC-005 — Perketat CSP CMS

- Status: `OPEN`
- Masalah: CSP production masih mengizinkan `'unsafe-inline'` untuk script dan
  style.
- Rencana: gunakan nonce atau hash yang kompatibel dengan Next.js dan hapus
  allowance yang tidak dibutuhkan.
- Kriteria selesai: CMS tetap berfungsi dengan CSP production tanpa violation
  yang tidak diharapkan.

## P2 — reliability dan operasional

### OPS-001 — Audit log perubahan admin

- Status: `OPEN`
- Simpan actor, action, entity, entity ID, waktu, dan ringkasan perubahan tanpa
  merekam password, token, atau secret.

### OPS-002 — Batasi dan kelola sesi aktif

- Status: `OPEN`
- Tambahkan batas sesi aktif per admin, daftar sesi, revoke per-session, dan
  pembersihan session record terjadwal.

### REL-001 — Optimistic concurrency untuk editor

- Status: `OPEN`
- Gunakan version atau `updatedAt` precondition agar dua editor tidak saling
  menimpa perubahan tanpa peringatan.

### REL-002 — Rekonsiliasi penghapusan media

- Status: `OPEN`
- Masalah: kegagalan delete pada provider setelah record database dihapus dapat
  meninggalkan file orphan.
- Rencana: gunakan outbox/retry job atau status pending deletion yang dapat
  direkonsiliasi.

### DRY-003 — Rapikan server actions CMS

- Status: `OPEN`
- Satukan parsing `FormData`, normalisasi nullable field, pemetaan error API, dan
  pola revalidation. Gunakan schema validation bersama agar error dapat
  ditampilkan per-field tanpa melempar generic page error.

## Checklist verifikasi setiap penyelesaian

1. Tambahkan atau perbarui test yang membuktikan perbaikannya.
2. Jalankan `npm run lint` dari root.
3. Jalankan test backend.
4. Jalankan production build seluruh workspace.
5. Jalankan `npm audit --omit=dev`.
6. Validasi schema dan migration Prisma.
7. Perbarui status item, tanggal verifikasi, serta referensi commit/PR.
8. Jangan menyimpan token, secret, data pribadi, atau output `.env` di log ini.

## Riwayat

| Tanggal | Perubahan |
| --- | --- |
| 24 November 2026 | Log dibuat dari audit integrasi CMS/backend, autentikasi, CORS, CSRF, rate limiting, dependency, dan kualitas kode. |
