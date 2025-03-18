/*
  Warnings:

  - You are about to drop the column `regimeTributario` on the `Contribuinte` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Contribuinte" DROP COLUMN "regimeTributario",
ADD COLUMN     "regime_tributario" "RegimeTributario" NOT NULL DEFAULT 'SIMPLES_NACIONAL';
