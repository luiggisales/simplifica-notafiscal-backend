/*
  Warnings:

  - You are about to drop the column `descricao` on the `CnaesSecundarios` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[contribuinteId,codigo]` on the table `CnaesSecundarios` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "CnaesSecundarios" DROP COLUMN "descricao";

-- CreateTable
CREATE TABLE "Cnae" (
    "id" SERIAL NOT NULL,
    "codigo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Cnae_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Cnae_codigo_key" ON "Cnae"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "CnaesSecundarios_contribuinteId_codigo_key" ON "CnaesSecundarios"("contribuinteId", "codigo");
