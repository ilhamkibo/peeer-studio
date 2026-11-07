# Entity Relationship Diagram

## Status

Diagram berikut adalah model data portfolio yang diimplementasikan di
`apps/api/prisma/schema.prisma`. Frontend saat ini masih membaca data statis dari
`apps/web/app/lib/work.ts`; integrasi API dan migrasi data dilakukan terpisah.

```mermaid
erDiagram
    PRACTICE ||--o{ PROJECT : categorizes
    PROJECT ||--o{ PROJECT_IMAGE : has
    PROJECT ||--o{ PROJECT_NOTE : contains
    PROJECT ||--o{ PROJECT_CREDIT : credits
    MEDIA_ASSET ||--o{ PROJECT_IMAGE : reused_by
    MEDIA_ASSET o|--o{ SITE_SETTINGS : logo_for
    MEDIA_ASSET o|--o{ HOME_PAGE : hero_for

    SITE_SETTINGS {
        string id PK
        string studio_name
        string tagline
        string city
        string country
        int founded_year
        string contact_name
        string phone_display
        string phone_href
        string instagram_url
        string instagram_handle
        string default_seo_title
        string default_seo_description
        uuid logo_id FK
        datetime created_at
        datetime updated_at
    }

    HOME_PAGE {
        string id PK
        string hero_heading
        text hero_statement
        string hero_cta_label
        uuid hero_image_id FK
        string hero_image_caption
        string work_label
        string work_category_label
        string work_heading
        text work_introduction
        string work_cta_label
        string studio_label
        string studio_heading
        text studio_introduction
        text studio_description
        string studio_cta_label
        string studio_footnote_primary
        string studio_footnote_secondary
        string practice_label
        string practice_heading
        string contact_label
        string contact_heading
        text contact_introduction
        string contact_cta_label
        string seo_title
        string seo_description
        datetime created_at
        datetime updated_at
    }

    PRACTICE {
        uuid id PK
        string slug UK
        string title
        string short_title
        string number
        int sort_order UK
        string headline
        text introduction
        string seo_title
        string seo_description
        datetime created_at
        datetime updated_at
    }

    PROJECT {
        uuid id PK
        uuid practice_id FK
        string slug UK
        string title
        text description
        string client
        string location
        int project_year
        string area
        string scope
        string completion_status
        string seo_title
        string seo_description
        boolean is_indexable
        enum status
        int sort_order
        int featured_order UK
        int navigation_order UK
        datetime published_at
        datetime created_at
        datetime updated_at
    }

    PROJECT_IMAGE {
        uuid id PK
        uuid project_id FK
        uuid media_id FK
        string caption
        int sort_order
        datetime created_at
        datetime updated_at
    }

    PROJECT_NOTE {
        uuid id PK
        uuid project_id FK
        string title
        text body
        int sort_order
        datetime created_at
        datetime updated_at
    }

    PROJECT_CREDIT {
        uuid id PK
        uuid project_id FK
        string label
        string value
        int sort_order
        datetime created_at
        datetime updated_at
    }

    MEDIA_ASSET {
        uuid id PK
        string provider
        string provider_file_id
        string file_path
        string url
        string alt_text
        string mime_type
        int width
        int height
        int size_bytes
        string original_name
        datetime created_at
        datetime updated_at
    }
```

## Aturan model

- `slug` pada practice dan project harus unik dan URL-safe.
- `short_title` menyediakan label practice yang ringkas untuk kartu project,
  misalnya `INTERIOR`, tanpa memotong judul lengkap di frontend.
- Satu project berada dalam satu practice; satu practice dapat memiliki banyak
  project.
- Project dapat memiliki nol atau lebih gambar, catatan, dan credit.
- File dikelola sebagai `MediaAsset` agar satu upload dapat dipakai ulang untuk
  gambar project, logo, atau hero homepage tanpa menduplikasi metadata file.
- `provider` dan `provider_file_id` mengidentifikasi file pada layanan storage;
  kombinasinya unik. `file_path` menyimpan lokasi file di media library sehingga
  backend dapat mengelola atau menghapus file provider dengan aman.
- `alt_text` wajib diisi pada media dan divalidasi oleh API untuk gambar
  informatif.
- `Practice.sort_order` unik secara global. `Project.sort_order` unik hanya di
  dalam practice yang sama, sehingga setiap practice memiliki urutan project
  sendiri.
- Kombinasi `project_id` dan `sort_order` pada gambar, catatan, dan credit harus
  unik.
- `featured_order` yang tidak `null` memasukkan project ke Selected Work di
  homepage. Nilainya unik agar urutan featured tidak ambigu.
- `navigation_order` menentukan urutan Next Perspective lintas practice. Nilai
  `null` mengecualikan project dari rangkaian navigasi tersebut.
- Status project hanya `draft` atau `published`. Project hanya dapat ditampilkan
  kepada publik ketika statusnya `published`; service API juga harus memastikan
  `published_at` sudah terisi dan tidak berada di masa depan.
- Menghapus project ikut menghapus relasi gambar, catatan, dan credit-nya, tetapi
  tidak menghapus file media yang mungkin masih dipakai di tempat lain.
- Media yang masih digunakan tidak dapat dihapus. Practice yang masih memiliki
  project juga tidak dapat dihapus.
- `SiteSettings` dan `HomePage` menggunakan record bernama `main` sebagai
  singleton aplikasi. API harus melakukan upsert pada record tersebut.
- Detail case study dan override SEO bersifat opsional. Frontend hanya
  menampilkan field opsional yang telah diisi editor.

## Audit kebutuhan frontend

| Tampilan | Data dinamis | Sumber model |
| --- | --- | --- |
| Header/footer dan kontak | nama studio, tagline, lokasi, logo, telepon, Instagram, default SEO | `SiteSettings`, `MediaAsset` |
| Homepage | hero, intro work, profil studio, practice heading, CTA kontak, SEO | `HomePage`, `MediaAsset` |
| Daftar practice | nomor, judul, label ringkas, slug, urutan | `Practice` |
| Halaman practice | headline, introduction, SEO, project published per practice | `Practice`, `Project` |
| Selected work | project featured dan urutannya | `Project.featured_order` |
| Detail project | judul, deskripsi, case study, gambar, caption, catatan, credit, SEO | `Project`, `ProjectImage`, `ProjectNote`, `ProjectCredit`, `MediaAsset` |
| Navigasi next project | urutan project published lintas practice | `Project.navigation_order` |

Struktur layout, label navigasi, dan fallback error/empty state tetap berada di
kode karena merupakan bagian dari antarmuka, bukan konten editorial. Seluruh
konten bisnis yang wajar diubah melalui CMS sudah memiliki tempat di skema.

