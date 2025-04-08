-- DropForeignKey
ALTER TABLE "Tomador" DROP CONSTRAINT "Tomador_codigo_municipio_fkey";

-- AlterTable
ALTER TABLE "Tomador" ALTER COLUMN "codigo_municipio" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Tomador" ADD CONSTRAINT "Tomador_codigo_municipio_fkey" FOREIGN KEY ("codigo_municipio") REFERENCES "Municipio"("id") ON DELETE SET NULL ON UPDATE CASCADE;
