// Plantas que la Mesa de Soporte vigila: solo las ya habilitadas por UTE.
//
// Una planta en trámite está instalada pero con la llave baja (no puede
// encenderse hasta que UTE la habilite), así que Growatt la da "en falla" o sin
// generar. Pedido del 6-dic-2026: había diez casos de "falla del inversor"
// abiertos sobre obras en trámite. No entran al vigía, ni al chequeo de "genera
// menos", ni a la mesa.
//
// El criterio es el mismo del monitoreo diario (reportesFv/monitor): la
// cascada de habilitación y, si no hay fecha, el mes desde el que se le manda
// el reporte mensual (clientes viejos que nunca pasaron por el pipeline).

import { SoporteCasoEstado, type StageType } from "@prisma/client";

import { prisma } from "../../lib/prisma.js";
import { UTE_PRINCIPAL } from "../suministros.service.js";
import { ETAPAS_UTE, resolverHabilitadoEn, resolverOperativaDesde } from "../reportesFv/monitor/habilitacion.js";

export async function proyectosHabilitados(projectIds: string[], ahora = new Date()): Promise<Set<string>> {
  if (projectIds.length === 0) return new Set();
  const proyectos = await prisma.project.findMany({
    where: { id: { in: projectIds } },
    select: {
      id: true,
      postHabilitacionInicioEn: true,
      actualUteEnd: true,
      uteProcesses: { where: { deletedAt: null, ...UTE_PRINCIPAL }, select: { currentStage: true, finalizedAt: true } },
      stages: {
        where: { deletedAt: null, name: { in: ETAPAS_UTE as StageType[] } },
        select: { name: true, actualEndDate: true, status: true },
      },
      reporteFvConfig: { select: { mesInicio: true } },
    },
  });
  const out = new Set<string>();
  for (const p of proyectos) {
    const { desde } = resolverOperativaDesde({
      habilitadoEn: resolverHabilitadoEn(p),
      mesInicioReportes: p.reporteFvConfig?.mesInicio ?? null,
    });
    if (desde && desde <= ahora) out.add(p.id);
  }
  return out;
}

/**
 * Descarta los casos abiertos de plantas sin habilitar (los que se abrieron
 * antes de este filtro). Se marcan vistos para que no aparezcan en "Se
 * arreglaron solas".
 */
export async function descartarCasosNoHabilitadas(): Promise<number> {
  const abiertos = await prisma.soporteCaso.findMany({
    where: { estado: SoporteCasoEstado.ABIERTO },
    select: { projectId: true },
    distinct: ["projectId"],
  });
  const ids = abiertos.map((c) => c.projectId);
  const habilitadas = await proyectosHabilitados(ids);
  const fuera = ids.filter((id) => !habilitadas.has(id));
  if (fuera.length === 0) return 0;
  const ahora = new Date();
  const r = await prisma.soporteCaso.updateMany({
    where: { projectId: { in: fuera }, estado: SoporteCasoEstado.ABIERTO },
    data: {
      estado: SoporteCasoEstado.DESCARTADO,
      resueltoEn: ahora,
      vistoEn: ahora,
      motivoCierre: "La planta todavía no está habilitada por UTE: la Mesa no la vigila hasta que se habilite.",
    },
  });
  return r.count;
}
