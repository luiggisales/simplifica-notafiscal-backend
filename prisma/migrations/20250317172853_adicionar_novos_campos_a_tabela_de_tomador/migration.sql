/*
  Warnings:

  - Added the required column `razaoSocial` to the `Tomador` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Tomador" ADD COLUMN     "bairro" TEXT,
ADD COLUMN     "cep" TEXT,
ADD COLUMN     "cidade" TEXT,
ADD COLUMN     "estado" TEXT,
ADD COLUMN     "numero" TEXT,
ADD COLUMN     "razaoSocial" TEXT NOT NULL;
