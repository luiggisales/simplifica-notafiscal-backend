-- CreateTable
CREATE TABLE "FaturamentoAnual" (
    "id" SERIAL NOT NULL,
    "contribuinteId" INTEGER NOT NULL,
    "ano" INTEGER NOT NULL,
    "faturamento" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FaturamentoAnual_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FaturamentoAnual_contribuinteId_ano_idx" ON "FaturamentoAnual"("contribuinteId", "ano");

-- AddForeignKey
ALTER TABLE "FaturamentoAnual" ADD CONSTRAINT "FaturamentoAnual_contribuinteId_fkey" FOREIGN KEY ("contribuinteId") REFERENCES "Contribuinte"("id") ON DELETE CASCADE ON UPDATE CASCADE;
