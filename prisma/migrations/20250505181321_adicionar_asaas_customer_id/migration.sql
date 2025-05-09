/*
  Warnings:

  - A unique constraint covering the columns `[asaasCustomerId]` on the table `Contribuinte` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Contribuinte" ADD COLUMN     "asaasCustomerId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Contribuinte_asaasCustomerId_key" ON "Contribuinte"("asaasCustomerId");
