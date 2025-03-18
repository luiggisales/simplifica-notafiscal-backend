-- CreateEnum
CREATE TYPE "TipoPessoa" AS ENUM ('FISICA', 'JURIDICA');

-- AlterTable
ALTER TABLE "Tomador" ADD COLUMN     "tipoPessoa" "TipoPessoa" NOT NULL DEFAULT 'JURIDICA';
