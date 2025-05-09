/*
  Warnings:

  - Changed the type of `status` on the `Assinatura` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "StatusAssinatura" AS ENUM ('ACTIVE', 'INACTIVE', 'CANCELED');

-- Etapa 2: atualizar os registros existentes com um valor padrão
UPDATE "Assinatura" SET "status" = 'ACTIVE'; -- ou outro valor apropriado

-- AlterTable
ALTER TABLE "Assinatura" DROP COLUMN "status",
ADD COLUMN     "status" "StatusAssinatura" NOT NULL;
