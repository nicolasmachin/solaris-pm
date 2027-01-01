-- AlterTable
ALTER TABLE "sales_leads" ADD COLUMN     "ampliacionDeProjectId" TEXT;

-- AddForeignKey
ALTER TABLE "sales_leads" ADD CONSTRAINT "sales_leads_ampliacionDeProjectId_fkey" FOREIGN KEY ("ampliacionDeProjectId") REFERENCES "projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;
