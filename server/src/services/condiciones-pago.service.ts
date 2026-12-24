// Condiciones de pago de un proyecto: las residenciales (seña de USD 500 y
// 50/30/20) o las de empresa (5/45/30/20, con el segundo pago un mes antes de
// la obra). Las usan el contrato, el plan de pagos y el aviso de cobro.

import { Prisma } from "@prisma/client";

import { prisma } from "../lib/prisma.js";

export type CondicionesPago = "RESIDENCIAL" | "EMPRESA";

type Fila = { projectId: string; propuesta: string | null; contrato: string | null };

async function leer(projectIds: string[]): Promise<Fila[]> {
  if (!projectIds.length) return [];
  // Los snapshots son pesados: se extrae solo el dato que hace falta. Los
  // publicados antes del cotizador B2B no traen variante: son residenciales.
  // Sin propuesta publicada manda el tipo de cliente del lead.
  return prisma.$queryRaw<Fila[]>`
    SELECT p.id AS "projectId",
      (SELECT COALESCE(
          (SELECT COALESCE(v.snapshot->'data'->>'variante', 'RESIDENCIAL')
             FROM proposal_v2_versions v
            WHERE v."leadId" = l.id AND v.status = 'PUBLISHED'
            ORDER BY v."versionNumber" DESC LIMIT 1),
          l."tipoCliente"::text)
         FROM sales_leads l
        WHERE l."convertedToProjectId" = p.id
        ORDER BY l."createdAt" DESC LIMIT 1) AS propuesta,
      (SELECT COALESCE(c.snapshot->'data'->'comercial'->>'condicionesPago', 'RESIDENCIAL')
         FROM contract_versions c
        WHERE c."projectId" = p.id AND c.status = 'PUBLISHED'
        ORDER BY c."versionNumber" DESC LIMIT 1) AS contrato
    FROM projects p
    WHERE p.id IN (${Prisma.join(projectIds)})`;
}

/** Lo que le corresponde al contrato que se está por armar: lo que se propuso. */
export async function condicionesPropuestas(projectId: string): Promise<CondicionesPago> {
  const [fila] = await leer([projectId]);
  return fila?.propuesta === "EMPRESA" ? "EMPRESA" : "RESIDENCIAL";
}

/**
 * Los proyectos que se cobran con condiciones de empresa. Si ya hay un contrato
 * emitido manda el contrato: es lo que se firmó.
 */
export async function proyectosConCondicionesEmpresa(projectIds: string[]): Promise<Set<string>> {
  const filas = await leer([...new Set(projectIds)]);
  return new Set(filas.filter((f) => (f.contrato ?? f.propuesta) === "EMPRESA").map((f) => f.projectId));
}
