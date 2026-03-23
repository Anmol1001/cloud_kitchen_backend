-- AlterTable
ALTER TABLE "menu_categories" ALTER COLUMN "isActive" DROP NOT NULL;

-- AlterTable
ALTER TABLE "menu_subcategories" ALTER COLUMN "isActive" DROP NOT NULL,
ALTER COLUMN "isActive" DROP DEFAULT;
