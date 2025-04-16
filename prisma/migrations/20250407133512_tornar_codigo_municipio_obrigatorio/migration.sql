/*
  Warnings:

  - Made the column `codigo_municipio` on table `Tomador` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE "Tomador" DROP CONSTRAINT "Tomador_codigo_municipio_fkey";

-- AlterTable
ALTER TABLE "Tomador" ALTER COLUMN "codigo_municipio" SET NOT NULL;

-- AddForeignKey
ALTER TABLE "Tomador" ADD CONSTRAINT "Tomador_codigo_municipio_fkey" FOREIGN KEY ("codigo_municipio") REFERENCES "Municipio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
