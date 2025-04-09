-- CreateEnum
CREATE TYPE "TipoNotificacao" AS ENUM ('FATURAMENTO', 'VENCIMENTO_DAS', 'ANIVERSARIO', 'MENSALIDADE', 'GERAL');

-- CreateTable
CREATE TABLE "Notificacao" (
    "id" SERIAL NOT NULL,
    "contribuinteId" INTEGER NOT NULL,
    "tipo" "TipoNotificacao" NOT NULL,
    "mensagem" TEXT NOT NULL,
    "lida" BOOLEAN NOT NULL DEFAULT false,
    "dataNotificacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Notificacao_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Notificacao" ADD CONSTRAINT "Notificacao_contribuinteId_fkey" FOREIGN KEY ("contribuinteId") REFERENCES "Contribuinte"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
