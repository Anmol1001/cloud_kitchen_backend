/*
  Warnings:

  - You are about to drop the column `Address` on the `restaurants` table. All the data in the column will be lost.
  - Added the required column `address` to the `restaurants` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "restaurants" DROP COLUMN "Address",
ADD COLUMN     "address" TEXT NOT NULL;
