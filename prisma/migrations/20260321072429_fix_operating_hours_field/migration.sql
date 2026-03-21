/*
  Warnings:

  - The `isClosed` column on the `restaurant_operating_hours` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "restaurant_operating_hours" ALTER COLUMN "closeTime" SET DATA TYPE TEXT,
DROP COLUMN "isClosed",
ADD COLUMN     "isClosed" BOOLEAN NOT NULL DEFAULT false;
