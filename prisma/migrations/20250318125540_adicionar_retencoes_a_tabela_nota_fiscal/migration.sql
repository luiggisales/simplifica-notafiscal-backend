-- AlterTable
ALTER TABLE "NotaFiscal" ADD COLUMN     "cofinsRetido" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "csllRetido" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "inssRetido" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "irRetido" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "pisRetido" BOOLEAN NOT NULL DEFAULT false;
