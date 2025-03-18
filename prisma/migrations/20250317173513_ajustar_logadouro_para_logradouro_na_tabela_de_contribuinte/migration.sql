/*
  Warnings:

  - You are about to drop the column `logadouro` on the `Contribuinte` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Contribuinte" DROP COLUMN "logadouro",
ADD COLUMN     "logradouro" TEXT;
