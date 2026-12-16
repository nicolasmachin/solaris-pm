-- Origen de lead "Prospección": los leads que salimos a buscar (mails a empresas).
ALTER TYPE "OrigenLead" ADD VALUE IF NOT EXISTS 'PROSPECCION' BEFORE 'OTRO';
