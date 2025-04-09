/*
  Warnings:

  - You are about to drop the column `itemListaServico` on the `NotaFiscal` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "NotaFiscal" DROP COLUMN "itemListaServico";

-- CreateTable
CREATE TABLE "FaturamentoHistorico" (
    "id" SERIAL NOT NULL,
    "contribuinteId" INTEGER NOT NULL,
    "tipo" TEXT NOT NULL,
    "valor" DOUBLE PRECISION NOT NULL,
    "faturamentoAnterior" TEXT NOT NULL,
    "faturamentoNovo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "dataAlteracao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FaturamentoHistorico_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "FaturamentoHistorico" ADD CONSTRAINT "FaturamentoHistorico_contribuinteId_fkey" FOREIGN KEY ("contribuinteId") REFERENCES "Contribuinte"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
