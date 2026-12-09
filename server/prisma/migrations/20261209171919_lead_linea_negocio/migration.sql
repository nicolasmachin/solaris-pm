-- CreateEnum
CREATE TYPE "LineaNegocio" AS ENUM ('FOTOVOLTAICA', 'MOVILIDAD_ELECTRICA');

-- AlterTable
ALTER TABLE "sales_leads" ADD COLUMN     "lineaNegocio" "LineaNegocio" NOT NULL DEFAULT 'FOTOVOLTAICA';

-- CreateIndex
CREATE INDEX "sales_leads_lineaNegocio_idx" ON "sales_leads"("lineaNegocio");

-- Los leads que nacieron de la agenda de cargadores son de movilidad eléctrica.
UPDATE "sales_leads" SET "lineaNegocio" = 'MOVILIDAD_ELECTRICA'
WHERE "id" IN (SELECT "leadId" FROM "reservas_cargador" WHERE "leadId" IS NOT NULL);
