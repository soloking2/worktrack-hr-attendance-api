/*
  Warnings:

  - You are about to drop the column `expectedHouse` on the `shifts` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "shifts" DROP COLUMN "expectedHouse",
ADD COLUMN     "expectedHour" DOUBLE PRECISION NOT NULL DEFAULT 8;
