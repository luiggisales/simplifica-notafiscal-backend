/*
  Warnings:

  - You are about to drop the column `codigo_municipio` on the `Tomador` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Tomador" DROP CONSTRAINT "Tomador_codigo_municipio_fkey";

-- AlterTable
ALTER TABLE "Tomador" DROP COLUMN "codigo_municipio",
ADD COLUMN     "codigo_ibge" TEXT;
