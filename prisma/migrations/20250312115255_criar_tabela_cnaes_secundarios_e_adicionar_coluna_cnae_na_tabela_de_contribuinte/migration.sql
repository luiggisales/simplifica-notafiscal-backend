/*
  Warnings:

  - The `tipo_recolhimento` column on the `Contribuinte` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "TipoRecolhimento" AS ENUM ('EMPRESA', 'AUTÔNOMO', 'SOCIEDADES_DE_PROFICIONAIS');

-- CreateEnum
CREATE TYPE "StatusContribuinte" AS ENUM ('ATIVO', 'INATIVO', 'NÃO_LIBERADO');

-- AlterTable
ALTER TABLE "Contribuinte" ADD COLUMN     "cnae" TEXT,
ADD COLUMN     "status" "StatusContribuinte" NOT NULL DEFAULT 'ATIVO',
DROP COLUMN "tipo_recolhimento",
ADD COLUMN     "tipo_recolhimento" "TipoRecolhimento" NOT NULL DEFAULT 'AUTÔNOMO';

-- CreateTable
CREATE TABLE "CnaesSecundarios" (
    "id" SERIAL NOT NULL,
    "codigo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "contribuinteId" INTEGER NOT NULL,

    CONSTRAINT "CnaesSecundarios_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "CnaesSecundarios" ADD CONSTRAINT "CnaesSecundarios_contribuinteId_fkey" FOREIGN KEY ("contribuinteId") REFERENCES "Contribuinte"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
