# Peeer Studio

Monorepo untuk website Peeer Studio dan backend API-nya.

## Struktur

- `apps/web` — frontend Next.js
- `apps/admin` — CMS Next.js (`http://localhost:3002`)
- `apps/api` — backend NestJS

## Menjalankan project

```bash
npm install
npm run dev
```

Frontend berjalan di `http://localhost:3000` dan API di
`http://localhost:3001/api`. Health check tersedia di
`http://localhost:3001/api/health`.

Perintah untuk menjalankan salah satu aplikasi saja:

```bash
npm run dev:web
npm run dev:api
npm run dev:admin
```

CMS memakai access token berumur pendek dan refresh token sekali pakai yang
dirotasi otomatis. Jalankan migrasi Prisma sebelum deployment dan simpan kedua
token hanya dalam cookie `HttpOnly`, seperti implementasi bawaan admin.

## Portfolio CMS di website publik

Untuk menampilkan portfolio CMS di website publik, salin `apps/web/.env.example`
ke `apps/web/.env.local` dan arahkan `API_URL` ke origin API NestJS. Set variabel
ini saat build dan runtime di produksi. Tanpa `API_URL`, web memakai portfolio
bawaan. Dalam mode CMS, homepage menampilkan hingga dua project pilihan dan
halaman practice menampilkan project yang sudah dipublish. Jalankan tes
integrasi web dengan `npm test --workspace @peeer/web`.

## Environment API

Salin `apps/api/.env.example` menjadi `apps/api/.env` bila perlu mengubah
port atau origin frontend yang diizinkan. Atur `CORS_ALLOWED_ORIGINS` sebagai
daftar origin yang dipisahkan koma (tanpa path), misalnya
`https://peeer.studio,https://admin.peeer.studio`.
