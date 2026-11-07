-- CreateEnum
CREATE TYPE "project_status" AS ENUM ('draft', 'published');

-- CreateTable
CREATE TABLE "practices" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "short_title" VARCHAR(80) NOT NULL,
    "number" VARCHAR(10) NOT NULL,
    "sort_order" INTEGER NOT NULL,
    "headline" VARCHAR(240) NOT NULL,
    "introduction" TEXT NOT NULL,
    "seo_title" VARCHAR(70),
    "seo_description" VARCHAR(170),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "practices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projects" (
    "id" UUID NOT NULL,
    "practice_id" UUID NOT NULL,
    "slug" VARCHAR(160) NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "description" TEXT NOT NULL,
    "client" VARCHAR(200),
    "location" VARCHAR(200),
    "project_year" INTEGER,
    "area" VARCHAR(100),
    "scope" VARCHAR(240),
    "completion_status" VARCHAR(160),
    "seo_title" VARCHAR(70),
    "seo_description" VARCHAR(170),
    "is_indexable" BOOLEAN NOT NULL DEFAULT false,
    "status" "project_status" NOT NULL DEFAULT 'draft',
    "sort_order" INTEGER NOT NULL,
    "featured_order" INTEGER,
    "navigation_order" INTEGER,
    "published_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_images" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "media_id" UUID NOT NULL,
    "caption" VARCHAR(240),
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "project_images_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_notes" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "body" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "project_notes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_credits" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "label" VARCHAR(100) NOT NULL,
    "value" VARCHAR(240) NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "project_credits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "media_assets" (
    "id" UUID NOT NULL,
    "provider" VARCHAR(50) NOT NULL DEFAULT 'imagekit',
    "provider_file_id" VARCHAR(255) NOT NULL,
    "file_path" VARCHAR(2048) NOT NULL,
    "url" VARCHAR(2048) NOT NULL,
    "alt_text" TEXT NOT NULL,
    "mime_type" VARCHAR(100) NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "size_bytes" INTEGER,
    "original_name" VARCHAR(255),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "site_settings" (
    "id" VARCHAR(50) NOT NULL DEFAULT 'main',
    "studio_name" VARCHAR(160) NOT NULL,
    "tagline" VARCHAR(240) NOT NULL,
    "city" VARCHAR(100) NOT NULL,
    "country" VARCHAR(100) NOT NULL,
    "founded_year" INTEGER NOT NULL,
    "contact_name" VARCHAR(160) NOT NULL,
    "phone_display" VARCHAR(50) NOT NULL,
    "phone_href" VARCHAR(50) NOT NULL,
    "instagram_url" TEXT NOT NULL,
    "instagram_handle" VARCHAR(100) NOT NULL,
    "default_seo_title" VARCHAR(70) NOT NULL,
    "default_seo_description" VARCHAR(170) NOT NULL,
    "logo_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "site_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "home_pages" (
    "id" VARCHAR(50) NOT NULL DEFAULT 'main',
    "hero_heading" VARCHAR(240) NOT NULL,
    "hero_statement" TEXT NOT NULL,
    "hero_cta_label" VARCHAR(160) NOT NULL,
    "hero_image_id" UUID,
    "hero_image_caption" VARCHAR(240),
    "work_label" VARCHAR(100) NOT NULL,
    "work_category_label" VARCHAR(160) NOT NULL,
    "work_heading" VARCHAR(240) NOT NULL,
    "work_introduction" TEXT NOT NULL,
    "work_cta_label" VARCHAR(160) NOT NULL,
    "studio_label" VARCHAR(100) NOT NULL,
    "studio_heading" VARCHAR(240) NOT NULL,
    "studio_introduction" TEXT NOT NULL,
    "studio_description" TEXT NOT NULL,
    "studio_cta_label" VARCHAR(160) NOT NULL,
    "studio_footnote_primary" VARCHAR(160),
    "studio_footnote_secondary" VARCHAR(160),
    "practice_label" VARCHAR(100) NOT NULL,
    "practice_heading" VARCHAR(240) NOT NULL,
    "contact_label" VARCHAR(100) NOT NULL,
    "contact_heading" VARCHAR(240) NOT NULL,
    "contact_introduction" TEXT NOT NULL,
    "contact_cta_label" VARCHAR(160) NOT NULL,
    "seo_title" VARCHAR(70),
    "seo_description" VARCHAR(170),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "home_pages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "practices_slug_key" ON "practices"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "practices_sort_order_key" ON "practices"("sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "projects_slug_key" ON "projects"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "projects_featured_order_key" ON "projects"("featured_order");

-- CreateIndex
CREATE UNIQUE INDEX "projects_navigation_order_key" ON "projects"("navigation_order");

-- CreateIndex
CREATE INDEX "projects_status_published_at_idx" ON "projects"("status", "published_at");

-- CreateIndex
CREATE INDEX "projects_practice_id_status_sort_order_idx" ON "projects"("practice_id", "status", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "projects_practice_id_sort_order_key" ON "projects"("practice_id", "sort_order");

-- CreateIndex
CREATE INDEX "project_images_media_id_idx" ON "project_images"("media_id");

-- CreateIndex
CREATE UNIQUE INDEX "project_images_project_id_sort_order_key" ON "project_images"("project_id", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "project_images_project_id_media_id_key" ON "project_images"("project_id", "media_id");

-- CreateIndex
CREATE UNIQUE INDEX "project_notes_project_id_sort_order_key" ON "project_notes"("project_id", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "project_credits_project_id_sort_order_key" ON "project_credits"("project_id", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "media_assets_url_key" ON "media_assets"("url");

-- CreateIndex
CREATE UNIQUE INDEX "media_assets_provider_provider_file_id_key" ON "media_assets"("provider", "provider_file_id");

-- CreateIndex
CREATE INDEX "site_settings_logo_id_idx" ON "site_settings"("logo_id");

-- CreateIndex
CREATE INDEX "home_pages_hero_image_id_idx" ON "home_pages"("hero_image_id");

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_practice_id_fkey" FOREIGN KEY ("practice_id") REFERENCES "practices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_images" ADD CONSTRAINT "project_images_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_images" ADD CONSTRAINT "project_images_media_id_fkey" FOREIGN KEY ("media_id") REFERENCES "media_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_notes" ADD CONSTRAINT "project_notes_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_credits" ADD CONSTRAINT "project_credits_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_id_fkey" FOREIGN KEY ("logo_id") REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "home_pages" ADD CONSTRAINT "home_pages_hero_image_id_fkey" FOREIGN KEY ("hero_image_id") REFERENCES "media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;
