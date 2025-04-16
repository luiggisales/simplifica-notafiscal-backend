/*
  Warnings:

  - You are about to drop the column `descricao` on the `Servico` table. All the data in the column will be lost.
  - Made the column `discriminacao` on table `Servico` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Servico" DROP COLUMN "descricao",
ALTER COLUMN "discriminacao" SET NOT NULL;
