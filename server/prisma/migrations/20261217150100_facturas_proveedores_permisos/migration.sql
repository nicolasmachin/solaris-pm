-- Quién lee las facturas de proveedores (con su detalle): los que ya ven
-- Finanzas, más Compras y Logística (pedido de Nicolás, 17-dic-2026). Va en una
-- migración aparte porque Postgres no deja usar un valor de enum en la misma
-- transacción que lo agrega. Después se ajusta desde la matriz de permisos;
-- re-correr no pisa nada.
INSERT INTO "permissions" ("id", "roleId", "module", "action")
SELECT md5(random()::text || r."id" || 'FACTURAS_PROVEEDORES'), r."id", 'FACTURAS_PROVEEDORES'::"Module", 'VIEW'::"Action"
FROM "roles" r
WHERE r."name" IN ('COMPRAS', 'LOGISTICA')
   OR EXISTS (SELECT 1 FROM "permissions" p WHERE p."roleId" = r."id" AND p."module" = 'FINANZAS' AND p."action" = 'VIEW')
ON CONFLICT ("roleId", "module", "action") DO NOTHING;
