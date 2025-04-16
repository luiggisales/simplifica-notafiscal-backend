/*
  Warnings:

  - You are about to drop the column `aliquotaMaxima` on the `ServicoCnae` table. All the data in the column will be lost.
  - You are about to drop the column `cnaes` on the `ServicoCnae` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "ServicoCnae" DROP COLUMN "aliquotaMaxima",
DROP COLUMN "cnaes";
