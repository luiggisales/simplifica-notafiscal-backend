/*
  Warnings:

  - Changed the type of `naturezaOperacao` on the `NotaFiscal` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "NaturezaOperacao" AS ENUM ('TRIBUTACAO_MUNICIPIO', 'TRIBUTACAO_FORA_MUNICIPIO', 'ISENCAO', 'IMUNIDADE', 'NAO_INCIDENCIA', 'EXPORTACAO');

-- AlterTable
ALTER TABLE "NotaFiscal" DROP COLUMN "naturezaOperacao",
ADD COLUMN     "naturezaOperacao" "NaturezaOperacao" NOT NULL;
