/*
  Warnings:

  - Made the column `contribuinteId` on table `Tomador` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "Tomador" DROP CONSTRAINT "Tomador_contribuinteId_fkey";

-- AlterTable
ALTER TABLE "Tomador" ALTER COLUMN "contribuinteId" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "Tomador" ADD CONSTRAINT "Tomador_contribuinteId_fkey" FOREIGN KEY ("contribuinteId") REFERENCES "Contribuinte"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
