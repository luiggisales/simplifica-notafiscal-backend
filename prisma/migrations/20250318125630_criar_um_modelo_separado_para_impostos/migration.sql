/*
  Warnings:

  - You are about to drop the column `valorCofins` on the `Servico` table. All the data in the column will be lost.
  - You are about to drop the column `valorCsll` on the `Servico` table. All the data in the column will be lost.
  - You are about to drop the column `valorInss` on the `Servico` table. All the data in the column will be lost.
  - You are about to drop the column `valorIr` on the `Servico` table. All the data in the column will be lost.
  - You are about to drop the column `valorIss` on the `Servico` table. All the data in the column will be lost.
  - You are about to drop the column `valorLiquido` on the `Servico` table. All the data in the column will be lost.
  - You are about to drop the column `valorPis` on the `Servico` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Servico" DROP COLUMN "valorCofins",
DROP COLUMN "valorCsll",
DROP COLUMN "valorInss",
DROP COLUMN "valorIr",
DROP COLUMN "valorIss",
DROP COLUMN "valorLiquido",
DROP COLUMN "valorPis";

-- CreateTable
CREATE TABLE "ImpostosServico" (
    "id" SERIAL NOT NULL,
    "servicoId" INTEGER NOT NULL,
    "valorIss" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "valorPis" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "valorCofins" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "valorInss" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "valorIr" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "valorCsll" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "valorLiquido" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ImpostosServico_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ImpostosServico_servicoId_key" ON "ImpostosServico"("servicoId");

-- AddForeignKey
ALTER TABLE "ImpostosServico" ADD CONSTRAINT "ImpostosServico_servicoId_fkey" FOREIGN KEY ("servicoId") REFERENCES "Servico"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
