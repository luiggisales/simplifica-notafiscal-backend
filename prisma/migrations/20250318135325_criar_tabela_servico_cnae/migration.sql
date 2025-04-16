-- CreateTable
CREATE TABLE "ServicoCnae" (
    "id" SERIAL NOT NULL,
    "codigoServico" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "cnaes" TEXT[],
    "aliquotaMaxima" DOUBLE PRECISION NOT NULL DEFAULT 5.0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ServicoCnae_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ServicoCnae_codigoServico_key" ON "ServicoCnae"("codigoServico");
