-- Agenda de cargadores: franjas configurables (por id), aprobación de
-- Operaciones y video obligatorio.

-- Estados: RESERVADA pasa a CONFIRMADA; se suman PENDIENTE y RECHAZADA.
ALTER TYPE "EstadoReservaCargador" RENAME VALUE 'RESERVADA' TO 'CONFIRMADA';
ALTER TYPE "EstadoReservaCargador" ADD VALUE 'PENDIENTE' BEFORE 'CONFIRMADA';
ALTER TYPE "EstadoReservaCargador" ADD VALUE 'RECHAZADA' BEFORE 'CANCELADA';

-- La franja deja de ser un enum fijo (mañana/tarde): apunta a una franja de la
-- configuración y guarda una copia del horario.
ALTER TABLE "reservas_cargador" ADD COLUMN "franjaId" TEXT;
ALTER TABLE "reservas_cargador" ADD COLUMN "horario" TEXT;
UPDATE "reservas_cargador" SET
  "franjaId" = CASE "franja" WHEN 'MANANA' THEN 'manana' WHEN 'TARDE' THEN 'tarde' END,
  "horario"  = CASE "franja" WHEN 'MANANA' THEN '9 a 13 h' WHEN 'TARDE' THEN '14 a 18 h' END
WHERE "franja" IS NOT NULL;
DROP INDEX "reservas_cargador_fecha_franja_idx";
ALTER TABLE "reservas_cargador" DROP COLUMN "franja";
DROP TYPE "FranjaCargador";
CREATE INDEX "reservas_cargador_fecha_franjaId_idx" ON "reservas_cargador"("fecha", "franjaId");

ALTER TABLE "reservas_cargador" ADD COLUMN "videoId" TEXT;
ALTER TABLE "reservas_cargador" ADD COLUMN "googleEventId" TEXT;
ALTER TABLE "reservas_cargador" ADD COLUMN "aprobadaEn" TIMESTAMPTZ(6);
ALTER TABLE "reservas_cargador" ADD COLUMN "aprobadaPorId" TEXT;
ALTER TABLE "reservas_cargador" ADD COLUMN "rechazadaEn" TIMESTAMPTZ(6);
ALTER TABLE "reservas_cargador" ADD COLUMN "motivoRechazo" TEXT;
