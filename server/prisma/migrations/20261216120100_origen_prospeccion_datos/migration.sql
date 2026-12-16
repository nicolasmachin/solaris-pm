-- Pasa a PROSPECCION los leads que se cargaron como "Otro" con detalle
-- "Prospección (Venancio)", "Prospeccion Venancio" o "Prospección por mail de
-- Venancio (nov-2026)" mientras no existía el origen. Del detalle se saca la
-- palabra "Prospección" (y los paréntesis si envolvían todo lo demás).
-- Va en una migración aparte porque el valor nuevo del enum no se puede usar en
-- la misma transacción en que se crea.
WITH sin_prefijo AS (
  SELECT id, BTRIM(REGEXP_REPLACE("origenDetalle", '^\s*prospecci[oó]n\s*', '', 'i')) AS d
  FROM "sales_leads"
  WHERE "origen" = 'OTRO' AND "origenDetalle" ~* '^\s*prospecci[oó]n'
)
UPDATE "sales_leads" l
SET "origen" = 'PROSPECCION',
    "origenDetalle" = NULLIF(BTRIM(CASE WHEN s.d ~ '^\(.*\)$' THEN SUBSTRING(s.d FROM 2 FOR LENGTH(s.d) - 2) ELSE s.d END), '')
FROM sin_prefijo s
WHERE l.id = s.id;
