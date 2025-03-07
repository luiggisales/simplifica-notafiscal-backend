-- CreateTable
CREATE TABLE "NfseDetalhes" (
    "id" SERIAL NOT NULL,
    "codigoVerificacao" TEXT,
    "xml" TEXT,
    "notaFiscalId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NfseDetalhes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "NfseDetalhes_notaFiscalId_key" ON "NfseDetalhes"("notaFiscalId");

-- AddForeignKey
ALTER TABLE "NfseDetalhes" ADD CONSTRAINT "NfseDetalhes_notaFiscalId_fkey" FOREIGN KEY ("notaFiscalId") REFERENCES "NotaFiscal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
