/*
  Warnings:

  - A unique constraint covering the columns `[numero,serie,contribuinteId]` on the table `NotaFiscal` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "NotaFiscal_numero_key";

-- DropIndex
DROP INDEX "NotaFiscal_serie_key";

-- CreateIndex
CREATE UNIQUE INDEX "NotaFiscal_numero_serie_contribuinteId_key" ON "NotaFiscal"("numero", "serie", "contribuinteId");
