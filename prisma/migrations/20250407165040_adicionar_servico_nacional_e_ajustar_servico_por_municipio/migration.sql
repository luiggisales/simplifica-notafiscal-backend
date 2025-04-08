-- AlterTable
ALTER TABLE "ServicoPorMunicipio" ADD COLUMN     "isNacional" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE "ServicoNacional" (
    "id" SERIAL NOT NULL,
    "codigo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ServicoNacional_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ServicoNacional_codigo_key" ON "ServicoNacional"("codigo");
