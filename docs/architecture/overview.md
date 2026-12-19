# Architecture Overview

## Tujuan

Peeer Studio dibangun sebagai monorepo untuk website profil dan portfolio
studio arsitektur. Monorepo menyatukan frontend, backend, dependency lockfile,
dan perintah pengembangan dalam satu repository.

## Struktur sistem

```text
peeer-studio/
├── apps/
│   ├── web/          # Next.js frontend
│   ├── admin/        # Next.js CMS
│   └── api/          # NestJS backend
├── docs/             # Dokumentasi arsitektur, ADR, dan produk
├── package.json      # npm workspace dan perintah lint/build/dev
└── package-lock.json # Lockfile tunggal seluruh workspace
```

### Frontend (`apps/web`)

- Menggunakan Next.js App Router dan React.
- Menyajikan halaman profil, practice, dan detail project.
- Menggunakan Server Components secara default.
- Konten portfolio saat ini berasal dari `apps/web/app/lib/work.ts`.
- Asset gambar dan font disimpan di `apps/web/public` dan
  `apps/web/app/fonts`.

### Backend (`apps/api`)

- Menggunakan NestJS dengan adapter Express.
- Seluruh route menggunakan prefix `/api`.
- Menyediakan metadata API melalui `GET /api`.
- Menyediakan health check melalui `GET /api/health`.
- Mengizinkan origin browser melalui allowlist `CORS_ALLOWED_ORIGINS`.

Backend menggunakan PostgreSQL/Prisma sebagai sumber data CMS untuk project,
practice, media, dan site settings. CMS mengakses endpoint admin dengan access
token singkat serta refresh token yang dirotasi dan disimpan secara hashed.

## Runtime lokal

| Komponen | URL default | Konfigurasi |
| --- | --- | --- |
| Web | `http://localhost:3000` | Next.js default |
| CMS | `http://localhost:3002` | Next.js admin |
| API | `http://localhost:3001/api` | `PORT` |
| CORS origin | `http://localhost:3000,http://localhost:3002` | `CORS_ALLOWED_ORIGINS` |

Ketiga aplikasi dapat dijalankan bersamaan dari root dengan `npm run dev`.

## Batas tanggung jawab

- Web bertanggung jawab atas rendering, navigasi, SEO, accessibility, dan
  presentasi visual.
- API bertanggung jawab atas kontrak HTTP, validasi input, business logic,
  serta akses data ketika persistence ditambahkan.
- Root workspace bertanggung jawab atas orkestrasi perintah dan dependency
  resolution lintas aplikasi.

## Prinsip pengembangan

1. Kontrak API harus eksplisit dan backward-compatible bila memungkinkan.
2. Logic domain ditempatkan di service backend, bukan controller.
3. UI menggunakan komponen reusable dan Server Components secara default.
4. Informasi project yang belum dikonfirmasi tidak boleh dipublikasikan sebagai
   fakta.
5. Setiap perubahan arsitektur penting dicatat sebagai ADR baru.

