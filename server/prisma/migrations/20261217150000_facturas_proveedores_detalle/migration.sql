-- Detalle (líneas) de las facturas de proveedores traídas de Biller, y el
-- módulo de permisos para leerlas por el conector. Aditiva.
ALTER TYPE "Module" ADD VALUE IF NOT EXISTS 'FACTURAS_PROVEEDORES';
ALTER TABLE "facturas_recibidas" ADD COLUMN "detalle" JSONB;
ALTER TABLE "facturas_recibidas" ADD COLUMN "detalleEn" TIMESTAMPTZ(6);
