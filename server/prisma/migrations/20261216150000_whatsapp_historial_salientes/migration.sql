-- El historial importado al conectar un número en coexistencia quedó todo como
-- ENTRANTE: lo que mandaba el negocio no trae `to`, trae `from` = el número
-- propio. El teléfono del mensaje es el del hilo (el cliente), así que lo que
-- no mandó ese teléfono lo mandó el negocio.
UPDATE "whatsapp_mensajes"
SET "direccion" = 'SALIENTE'
WHERE "origen" = 'HISTORIAL'
  AND "direccion" = 'ENTRANTE'
  AND "payload"->>'from' IS NOT NULL
  AND "payload"->>'from' <> "telefono";
