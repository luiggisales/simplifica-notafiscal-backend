-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'GESTOR', 'CONTRIBUINTE');

-- CreateTable
CREATE TABLE "Usuario" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "senha" TEXT NOT NULL,
    "e_contribuinte" BOOLEAN NOT NULL DEFAULT true,
    "role" "Role" NOT NULL DEFAULT 'CONTRIBUINTE',
    "contribuinteId" INTEGER,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Contribuinte" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "razao_social" TEXT NOT NULL,
    "cnpj_cpf" TEXT NOT NULL,
    "logadouro" TEXT NOT NULL,
    "numero_casa" TEXT NOT NULL,
    "complemento" TEXT NOT NULL,
    "bairro" TEXT NOT NULL,
    "cep" TEXT NOT NULL,
    "telefone_comercial" TEXT NOT NULL,
    "telefone_celular" TEXT NOT NULL,
    "uf" TEXT NOT NULL,
    "municipio" TEXT NOT NULL,
    "inscricao_municipal" TEXT NOT NULL,
    "pis_pasep_nit" TEXT NOT NULL,
    "faturamento" TEXT NOT NULL,
    "tipo_recolhimento" TEXT NOT NULL,

    CONSTRAINT "Contribuinte_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_contribuinteId_key" ON "Usuario"("contribuinteId");

-- CreateIndex
CREATE UNIQUE INDEX "Contribuinte_razao_social_key" ON "Contribuinte"("razao_social");

-- CreateIndex
CREATE UNIQUE INDEX "Contribuinte_cnpj_cpf_key" ON "Contribuinte"("cnpj_cpf");

-- AddForeignKey
ALTER TABLE "Usuario" ADD CONSTRAINT "Usuario_contribuinteId_fkey" FOREIGN KEY ("contribuinteId") REFERENCES "Contribuinte"("id") ON DELETE SET NULL ON UPDATE CASCADE;
