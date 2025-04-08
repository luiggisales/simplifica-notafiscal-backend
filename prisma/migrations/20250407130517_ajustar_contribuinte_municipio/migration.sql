/*
  Warnings:

  - You are about to drop the column `municipio` on the `Contribuinte` table. All the data in the column will be lost.
  - You are about to drop the column `municipio` on the `Tomador` table. All the data in the column will be lost.
  - Added the required column `updatedAt` to the `CnaesSecundarios` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `Contribuinte` table without a default value. This is not possible if the table is not empty.
  - Made the column `codigo_municipio` on table `Contribuinte` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `updatedAt` to the `Municipio` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Contribuinte" DROP CONSTRAINT "Contribuinte_codigo_municipio_fkey";

-- AlterTable
ALTER TABLE "CnaesSecundarios" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "Contribuinte" DROP COLUMN "municipio",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "codigo_municipio" SET NOT NULL;

-- AlterTable
ALTER TABLE "Municipio" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "Tomador" DROP COLUMN "municipio";

-- AddForeignKey
ALTER TABLE "Contribuinte" ADD CONSTRAINT "Contribuinte_codigo_municipio_fkey" FOREIGN KEY ("codigo_municipio") REFERENCES "Municipio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
