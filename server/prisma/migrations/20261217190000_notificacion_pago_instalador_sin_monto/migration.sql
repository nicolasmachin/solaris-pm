-- Aviso: pago al instalador que nació en 0 (caso Carrato). Aditiva.
ALTER TYPE "NotificationType" ADD VALUE IF NOT EXISTS 'pago_instalador_sin_monto';
