/*
  Warnings:

  - A unique constraint covering the columns `[serie]` on the table `NotaFiscal` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "NotaFiscal_serie_key" ON "NotaFiscal"("serie");
