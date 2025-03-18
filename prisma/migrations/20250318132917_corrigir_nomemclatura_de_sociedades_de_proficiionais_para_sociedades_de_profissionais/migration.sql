/*
  Warnings:

  - The values [SOCIEDADES_DE_PROFICIONAIS] on the enum `TipoRecolhimento` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "TipoRecolhimento_new" AS ENUM ('EMPRESA', 'AUTÔNOMO', 'SOCIEDADES_DE_PROFISSIONAIS');
ALTER TABLE "Contribuinte" ALTER COLUMN "tipo_recolhimento" DROP DEFAULT;
ALTER TABLE "Contribuinte" ALTER COLUMN "tipo_recolhimento" TYPE "TipoRecolhimento_new" USING ("tipo_recolhimento"::text::"TipoRecolhimento_new");
ALTER TYPE "TipoRecolhimento" RENAME TO "TipoRecolhimento_old";
ALTER TYPE "TipoRecolhimento_new" RENAME TO "TipoRecolhimento";
DROP TYPE "TipoRecolhimento_old";
ALTER TABLE "Contribuinte" ALTER COLUMN "tipo_recolhimento" SET DEFAULT 'AUTÔNOMO';
COMMIT;
