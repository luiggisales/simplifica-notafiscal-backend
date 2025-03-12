/*
  Warnings:

  - You are about to drop the column `codigoVerificacao` on the `NotaFiscal` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "NotaFiscal" DROP COLUMN "codigoVerificacao",
ADD COLUMN     "chaveAcesso" TEXT;
