-- AlterTable
ALTER TABLE "tickets" ADD COLUMN     "soporteCasoId" TEXT;

-- AddForeignKey
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_soporteCasoId_fkey" FOREIGN KEY ("soporteCasoId") REFERENCES "soporte_casos"("id") ON DELETE SET NULL ON UPDATE CASCADE;
