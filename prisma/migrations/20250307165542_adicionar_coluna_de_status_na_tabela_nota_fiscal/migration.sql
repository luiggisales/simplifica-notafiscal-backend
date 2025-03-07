-- CreateEnum
CREATE TYPE "StatusNotaFiscal" AS ENUM ('EMITIDA', 'CANCELADA', 'PROCESSANDO');

-- AlterTable
ALTER TABLE "NotaFiscal" ADD COLUMN     "status" "StatusNotaFiscal" NOT NULL DEFAULT 'EMITIDA';
