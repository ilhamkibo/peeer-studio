-- AlterTable
ALTER TABLE "home_pages" ALTER COLUMN "seo_description" SET DATA TYPE VARCHAR(320);

-- AlterTable
ALTER TABLE "practices" ALTER COLUMN "seo_description" SET DATA TYPE VARCHAR(320);

-- AlterTable
ALTER TABLE "projects" ALTER COLUMN "seo_description" SET DATA TYPE VARCHAR(320);

-- AlterTable
ALTER TABLE "site_settings" ALTER COLUMN "default_seo_description" SET DATA TYPE VARCHAR(320);
