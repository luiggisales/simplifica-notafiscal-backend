/*
  Warnings:

  - Added the required column `descricao` to the `CnaesSecundarios` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "CnaesSecundarios" ADD COLUMN     "descricao" TEXT NOT NULL;
