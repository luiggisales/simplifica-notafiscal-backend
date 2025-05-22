/*
  Warnings:

  - Added the required column `plano_id` to the `Assinatura` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Assinatura" ADD COLUMN     "plano_id" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "Assinatura" ADD CONSTRAINT "Assinatura_plano_id_fkey" FOREIGN KEY ("plano_id") REFERENCES "Planos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
