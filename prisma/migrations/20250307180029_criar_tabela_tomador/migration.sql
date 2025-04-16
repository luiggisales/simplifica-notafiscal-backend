/*
  Warnings:

  - Added the required column `tomadorId` to the `NotaFiscal` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "NotaFiscal" ADD COLUMN     "tomadorId" INTEGER NOT NULL;

-- CreateTable
CREATE TABLE "Tomador" (
    "id" SERIAL NOT NULL,
    "cpfCnpj" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "endereco" TEXT,
    "municipio" TEXT,
    "uf" TEXT,
    "telefone" TEXT,
    "email" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Tomador_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Tomador_cpfCnpj_key" ON "Tomador"("cpfCnpj");

-- AddForeignKey
ALTER TABLE "NotaFiscal" ADD CONSTRAINT "NotaFiscal_tomadorId_fkey" FOREIGN KEY ("tomadorId") REFERENCES "Tomador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
