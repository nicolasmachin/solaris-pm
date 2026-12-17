-- Aviso automático al cliente desde el vigía de Soporte. Aditiva.
ALTER TABLE "soporte_casos" ADD COLUMN "avisoAutomaticoEn" TIMESTAMPTZ(6);
ALTER TABLE "soporte_casos" ADD COLUMN "avisoAutomaticoResultado" TEXT;
