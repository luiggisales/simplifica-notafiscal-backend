/*
  Warnings:

  - Added the required column `titulo` to the `Planos` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Planos" ADD COLUMN     "titulo" TEXT NOT NULL;
