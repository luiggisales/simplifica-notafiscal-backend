/*
  Warnings:

  - You are about to drop the column `aliquota` on the `NotaFiscal` table. All the data in the column will be lost.
  - You are about to drop the column `codigoTributacaoMunicipio` on the `NotaFiscal` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "NotaFiscal_numero_serie_contribuinteId_key";

-- AlterTable
ALTER TABLE "NotaFiscal" DROP COLUMN "aliquota",
DROP COLUMN "codigoTributacaoMunicipio";

-- AlterTable
ALTER TABLE "Servico" ADD COLUMN     "discriminacao" TEXT;
