-- AlterTable
ALTER TABLE "Tomador" ADD COLUMN     "contribuinteId" INTEGER;

-- AddForeignKey
ALTER TABLE "Tomador" ADD CONSTRAINT "Tomador_contribuinteId_fkey" FOREIGN KEY ("contribuinteId") REFERENCES "Contribuinte"("id") ON DELETE SET NULL ON UPDATE CASCADE;
