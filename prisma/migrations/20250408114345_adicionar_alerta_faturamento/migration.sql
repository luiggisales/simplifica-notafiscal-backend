-- CreateTable
CREATE TABLE "AlertaFaturamento" (
    "id" SERIAL NOT NULL,
    "contribuinteId" INTEGER NOT NULL,
    "mensagem" TEXT NOT NULL,
    "faturamento" TEXT NOT NULL,
    "dataAlerta" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AlertaFaturamento_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "AlertaFaturamento" ADD CONSTRAINT "AlertaFaturamento_contribuinteId_fkey" FOREIGN KEY ("contribuinteId") REFERENCES "Contribuinte"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
