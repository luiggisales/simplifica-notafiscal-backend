/*
  Warnings:

  - Changed the type of `status` on the `Assinatura` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "StatusAssinatura" AS ENUM ('ACTIVE', 'INACTIVE', 'CANCELED');

-- AlterTable
ALTER TABLE "Assinatura" DROP COLUMN "status",
ADD COLUMN     "status" "StatusAssinatura" NOT NULL;
