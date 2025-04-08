/*
  Warnings:

  - You are about to drop the column `createdAt` on the `ImpostosServico` table. All the data in the column will be lost.
  - You are about to drop the column `servicoId` on the `ImpostosServico` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `ImpostosServico` table. All the data in the column will be lost.
  - You are about to drop the column `valorCofins` on the `ImpostosServico` table. All the data in the column will be lost.
  - You are about to drop the column `valorCsll` on the `ImpostosServico` table. All the data in the column will be lost.
  - You are about to drop the column `valorInss` on the `ImpostosServico` table. All the data in the column will be lost.
  - You are about to drop the column `valorIr` on the `ImpostosServico` table. All the data in the column will be lost.
  - You are about to drop the column `valorIss` on the `ImpostosServico` table. All the data in the column will be lost.
  - You are about to drop the column `valorLiquido` on the `ImpostosServico` table. All the data in the column will be lost.
  - You are about to drop the column `valorPis` on the `ImpostosServico` table. All the data in the column will be lost.
  - You are about to drop the column `codigoVerificacao` on the `NfseDetalhes` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `NfseDetalhes` table. All the data in the column will be lost.
  - You are about to drop the column `notaFiscalId` on the `NfseDetalhes` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `NfseDetalhes` table. All the data in the column will be lost.
  - You are about to drop the column `codigoTributacaoMunicipio` on the `Servico` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `Servico` table. All the data in the column will be lost.
  - You are about to drop the column `notaFiscalId` on the `Servico` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Servico` table. All the data in the column will be lost.
  - You are about to drop the column `valorDeducoes` on the `Servico` table. All the data in the column will be lost.
  - You are about to drop the column `contribuinteId` on the `Tomador` table. All the data in the column will be lost.
  - You are about to drop the column `cpfCnpj` on the `Tomador` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `Tomador` table. All the data in the column will be lost.
  - You are about to drop the column `razaoSocial` on the `Tomador` table. All the data in the column will be lost.
  - You are about to drop the column `tipoPessoa` on the `Tomador` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Tomador` table. All the data in the column will be lost.
  - You are about to drop the `ServicoCnae` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[servico_id]` on the table `ImpostosServico` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[nota_fiscal_id]` on the table `NfseDetalhes` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[cpf_cnpj]` on the table `Tomador` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `servico_id` to the `ImpostosServico` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `ImpostosServico` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nota_fiscal_id` to the `NfseDetalhes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `NfseDetalhes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nota_fiscal_id` to the `Servico` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `Servico` table without a default value. This is not possible if the table is not empty.
  - Added the required column `contribuinte_id` to the `Tomador` table without a default value. This is not possible if the table is not empty.
  - Added the required column `cpf_cnpj` to the `Tomador` table without a default value. This is not possible if the table is not empty.
  - Added the required column `razao_social` to the `Tomador` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `Tomador` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "ImpostosServico" DROP CONSTRAINT "ImpostosServico_servicoId_fkey";

-- DropForeignKey
ALTER TABLE "NfseDetalhes" DROP CONSTRAINT "NfseDetalhes_notaFiscalId_fkey";

-- DropForeignKey
ALTER TABLE "Servico" DROP CONSTRAINT "Servico_notaFiscalId_fkey";

-- DropForeignKey
ALTER TABLE "Tomador" DROP CONSTRAINT "Tomador_contribuinteId_fkey";

-- DropIndex
DROP INDEX "ImpostosServico_servicoId_key";

-- DropIndex
DROP INDEX "NfseDetalhes_notaFiscalId_key";

-- DropIndex
DROP INDEX "Tomador_cpfCnpj_key";

-- AlterTable
ALTER TABLE "ImpostosServico" DROP COLUMN "createdAt",
DROP COLUMN "servicoId",
DROP COLUMN "updatedAt",
DROP COLUMN "valorCofins",
DROP COLUMN "valorCsll",
DROP COLUMN "valorInss",
DROP COLUMN "valorIr",
DROP COLUMN "valorIss",
DROP COLUMN "valorLiquido",
DROP COLUMN "valorPis",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "servico_id" INTEGER NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "valor_cofins" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
ADD COLUMN     "valor_csll" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
ADD COLUMN     "valor_inss" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
ADD COLUMN     "valor_ir" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
ADD COLUMN     "valor_iss" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
ADD COLUMN     "valor_liquido" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
ADD COLUMN     "valor_pis" DOUBLE PRECISION NOT NULL DEFAULT 0.0;

-- AlterTable
ALTER TABLE "NfseDetalhes" DROP COLUMN "codigoVerificacao",
DROP COLUMN "createdAt",
DROP COLUMN "notaFiscalId",
DROP COLUMN "updatedAt",
ADD COLUMN     "codigo_verificacao" TEXT,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "nota_fiscal_id" INTEGER NOT NULL,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "Servico" DROP COLUMN "codigoTributacaoMunicipio",
DROP COLUMN "createdAt",
DROP COLUMN "notaFiscalId",
DROP COLUMN "updatedAt",
DROP COLUMN "valorDeducoes",
ADD COLUMN     "codigo_tributacao_municipio" TEXT,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "nota_fiscal_id" INTEGER NOT NULL,
ADD COLUMN     "servico_por_municipio_id" INTEGER,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "valor_deducoes" DOUBLE PRECISION DEFAULT 0.0;

-- AlterTable
ALTER TABLE "Tomador" DROP COLUMN "contribuinteId",
DROP COLUMN "cpfCnpj",
DROP COLUMN "createdAt",
DROP COLUMN "razaoSocial",
DROP COLUMN "tipoPessoa",
DROP COLUMN "updatedAt",
ADD COLUMN     "contribuinte_id" INTEGER NOT NULL,
ADD COLUMN     "cpf_cnpj" TEXT NOT NULL,
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "razao_social" TEXT NOT NULL,
ADD COLUMN     "tipo_pessoa" "TipoPessoa" NOT NULL DEFAULT 'JURIDICA',
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- DropTable
DROP TABLE "ServicoCnae";

-- CreateTable
CREATE TABLE "Municipio" (
    "id" SERIAL NOT NULL,
    "codigo_ibge" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "uf" TEXT NOT NULL,

    CONSTRAINT "Municipio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ServicoPorMunicipio" (
    "id" SERIAL NOT NULL,
    "municipio_id" INTEGER NOT NULL,
    "codigo_servico" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "aliquota" DOUBLE PRECISION NOT NULL,
    "data_atualizacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ServicoPorMunicipio_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Municipio_codigo_ibge_key" ON "Municipio"("codigo_ibge");

-- CreateIndex
CREATE INDEX "ServicoPorMunicipio_municipio_id_idx" ON "ServicoPorMunicipio"("municipio_id");

-- CreateIndex
CREATE UNIQUE INDEX "ServicoPorMunicipio_municipio_id_codigo_servico_key" ON "ServicoPorMunicipio"("municipio_id", "codigo_servico");

-- CreateIndex
CREATE UNIQUE INDEX "ImpostosServico_servico_id_key" ON "ImpostosServico"("servico_id");

-- CreateIndex
CREATE UNIQUE INDEX "NfseDetalhes_nota_fiscal_id_key" ON "NfseDetalhes"("nota_fiscal_id");

-- CreateIndex
CREATE UNIQUE INDEX "Tomador_cpf_cnpj_key" ON "Tomador"("cpf_cnpj");

-- AddForeignKey
ALTER TABLE "Contribuinte" ADD CONSTRAINT "Contribuinte_codigo_municipio_fkey" FOREIGN KEY ("codigo_municipio") REFERENCES "Municipio"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tomador" ADD CONSTRAINT "Tomador_codigo_municipio_fkey" FOREIGN KEY ("codigo_municipio") REFERENCES "Municipio"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tomador" ADD CONSTRAINT "Tomador_contribuinte_id_fkey" FOREIGN KEY ("contribuinte_id") REFERENCES "Contribuinte"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NfseDetalhes" ADD CONSTRAINT "NfseDetalhes_nota_fiscal_id_fkey" FOREIGN KEY ("nota_fiscal_id") REFERENCES "NotaFiscal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ImpostosServico" ADD CONSTRAINT "ImpostosServico_servico_id_fkey" FOREIGN KEY ("servico_id") REFERENCES "Servico"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Servico" ADD CONSTRAINT "Servico_servico_por_municipio_id_fkey" FOREIGN KEY ("servico_por_municipio_id") REFERENCES "ServicoPorMunicipio"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Servico" ADD CONSTRAINT "Servico_nota_fiscal_id_fkey" FOREIGN KEY ("nota_fiscal_id") REFERENCES "NotaFiscal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServicoPorMunicipio" ADD CONSTRAINT "ServicoPorMunicipio_municipio_id_fkey" FOREIGN KEY ("municipio_id") REFERENCES "Municipio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
