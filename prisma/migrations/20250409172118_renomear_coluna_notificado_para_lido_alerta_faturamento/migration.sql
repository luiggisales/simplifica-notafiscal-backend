/*
  Warnings:

  - You are about to drop the column `notificado` on the `AlertaFaturamento` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "AlertaFaturamento" DROP COLUMN "notificado",
ADD COLUMN     "lido" BOOLEAN NOT NULL DEFAULT false;
