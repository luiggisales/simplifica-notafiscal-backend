/*
  Warnings:

  - You are about to drop the column `numeroRps` on the `NotaFiscal` table. All the data in the column will be lost.
  - You are about to drop the column `serieRps` on the `NotaFiscal` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[numero]` on the table `NotaFiscal` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `numero` to the `NotaFiscal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `serie` to the `NotaFiscal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tipo` to the `NotaFiscal` table without a default value. This is not possible if the table is not empty.
  - Added the required column `valor` to the `Servico` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "TipoNotaFiscal" AS ENUM ('SERVICO', 'PRODUTO', 'COMPRA');

-- DropIndex
DROP INDEX "NotaFiscal_numeroRps_key";

-- AlterTable
ALTER TABLE "NotaFiscal" DROP COLUMN "numeroRps",
DROP COLUMN "serieRps",
ADD COLUMN     "numero" TEXT NOT NULL,
ADD COLUMN     "serie" TEXT NOT NULL,
ADD COLUMN     "tipo" "TipoNotaFiscal" NOT NULL;

-- AlterTable
ALTER TABLE "Servico" ADD COLUMN     "valor" DOUBLE PRECISION NOT NULL;

-- CreateTable
CREATE TABLE "Produto" (
    "id" SERIAL NOT NULL,
    "descricao" TEXT NOT NULL,
    "quantidade" INTEGER NOT NULL,
    "valorUnitario" DOUBLE PRECISION NOT NULL,
    "notaFiscalId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Produto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Compra" (
    "id" SERIAL NOT NULL,
    "descricao" TEXT NOT NULL,
    "valorTotal" DOUBLE PRECISION NOT NULL,
    "notaFiscalId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Compra_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "NotaFiscal_numero_key" ON "NotaFiscal"("numero");

-- AddForeignKey
ALTER TABLE "Produto" ADD CONSTRAINT "Produto_notaFiscalId_fkey" FOREIGN KEY ("notaFiscalId") REFERENCES "NotaFiscal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Compra" ADD CONSTRAINT "Compra_notaFiscalId_fkey" FOREIGN KEY ("notaFiscalId") REFERENCES "NotaFiscal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
