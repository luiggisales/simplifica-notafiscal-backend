-- CreateTable
CREATE TABLE "Assinatura" (
    "id" SERIAL NOT NULL,
    "asaasId" TEXT NOT NULL,
    "contribuinteId" INTEGER NOT NULL,
    "valor" DOUBLE PRECISION NOT NULL,
    "ciclo" TEXT NOT NULL,
    "billingType" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "descricao" TEXT,
    "nextDueDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Assinatura_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Assinatura_asaasId_key" ON "Assinatura"("asaasId");

-- CreateIndex
CREATE INDEX "Assinatura_contribuinteId_idx" ON "Assinatura"("contribuinteId");

-- AddForeignKey
ALTER TABLE "Assinatura" ADD CONSTRAINT "Assinatura_contribuinteId_fkey" FOREIGN KEY ("contribuinteId") REFERENCES "Contribuinte"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
