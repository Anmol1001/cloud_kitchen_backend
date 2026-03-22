/*
  Warnings:

  - Changed the type of `minDistanceKm` on the `delivery_zones` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `maxDistanceKm` on the `delivery_zones` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "delivery_zones" DROP COLUMN "minDistanceKm",
ADD COLUMN     "minDistanceKm" DOUBLE PRECISION NOT NULL,
DROP COLUMN "maxDistanceKm",
ADD COLUMN     "maxDistanceKm" DOUBLE PRECISION NOT NULL;
