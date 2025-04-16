/*
  Warnings:

  - Added the required column `discriminacao` to the `NotaFiscal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `itemListaServico` to the `NotaFiscal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `codigo` to the `Servico` table without a default value. This is not possible if the table is not empty.
  - Added the required column `discriminacao` to the `Servico` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "NotaFiscal" ADD COLUMN     "aliquota" DOUBLE PRECISION,
ADD COLUMN     "codigoTributacaoMunicipio" TEXT,
ADD COLUMN     "codigoVerificacao" TEXT,
ADD COLUMN     "discriminacao" TEXT NOT NULL,
ADD COLUMN     "issRetido" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "itemListaServico" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Servico" ADD COLUMN     "aliquota" DOUBLE PRECISION,
ADD COLUMN     "codigo" TEXT NOT NULL,
ADD COLUMN     "codigoTributacaoMunicipio" TEXT,
ADD COLUMN     "discriminacao" TEXT NOT NULL;
