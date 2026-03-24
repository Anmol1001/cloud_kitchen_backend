/*
  Warnings:

  - Made the column `isDefault` on table `user_address` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "user_address" ALTER COLUMN "isDefault" SET NOT NULL,
ALTER COLUMN "isDefault" SET DEFAULT false;
