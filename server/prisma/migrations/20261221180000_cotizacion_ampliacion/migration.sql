-- Cotización a medida aceptada → ampliación del proyecto (21-dic-2026). Aditiva.
ALTER TABLE "cotizaciones" ADD COLUMN "ampliacionCreadaId" TEXT;
CREATE UNIQUE INDEX "cotizaciones_ampliacionCreadaId_key" ON "cotizaciones"("ampliacionCreadaId");
ALTER TABLE "cotizaciones" ADD CONSTRAINT "cotizaciones_ampliacionCreadaId_fkey" FOREIGN KEY ("ampliacionCreadaId") REFERENCES "projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;
