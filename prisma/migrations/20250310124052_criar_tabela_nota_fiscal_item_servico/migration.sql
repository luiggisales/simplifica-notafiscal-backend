/*
  Warnings:

  - You are about to drop the column `itemListaServico` on the `NotaFiscal` table. All the data in the column will be lost.
  - You are about to drop the column `discriminacao` on the `Servico` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "NotaFiscal" DROP COLUMN "itemListaServico";

-- AlterTable
ALTER TABLE "Servico" DROP COLUMN "discriminacao";

-- CreateTable
CREATE TABLE "NotaFiscalItemServico" (
    "id" SERIAL NOT NULL,
    "notaFiscalId" INTEGER NOT NULL,
    "codigoServico" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NotaFiscalItemServico_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "NotaFiscalItemServico" ADD CONSTRAINT "NotaFiscalItemServico_notaFiscalId_fkey" FOREIGN KEY ("notaFiscalId") REFERENCES "NotaFiscal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
