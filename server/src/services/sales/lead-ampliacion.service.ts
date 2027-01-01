// Lead de ampliación (dic-2026, encargo del caso Gabitto): cotizar la ampliación
// de una obra ya hecha con el cotizador de siempre. El lead nace desde el
// proyecto con los datos del cliente, el borrador arranca sin inversor (se usa el
// que ya tiene), la propuesta dice "Ampliación" y, al ganarse, la conversión lo
// cuelga de la obra original como -A1 (`datosConversion` toma
// `ampliacionDeProjectId`). No cuenta como lead nuevo en indicadores (`LEAD_FV`).

import { OrigenLead, ProposalVariante } from "@prisma/client";

import { prisma } from "../../lib/prisma.js";
import { notFound } from "../../utils/errors.js";
import { resolveRootProject } from "../ampliacion.service.js";
import { getDatosTecnicosObra } from "../datos-tecnicos-obra.service.js";
import { crearLead, type LeadActor } from "./leads.service.js";

/** Lo que ya tiene instalado, en una línea: "14 paneles de 550 W; inversor de 8 kW". */
export async function instaladoDe(projectId: string): Promise<{ texto: string | null; paneles: number | null; panelW: number | null; inversorKw: number | null }> {
  const d = await getDatosTecnicosObra(projectId);
  const paneles = d.preIngenieria?.cantidadPaneles ?? d.sistema?.cantidadPaneles ?? d.unifilar?.cantidadPaneles ?? null;
  const panelW = d.preIngenieria?.potenciaPanelW ?? d.sistema?.potenciasPanelW?.[0] ?? d.unifilar?.potenciasPanelW?.[0] ?? null;
  const inversorKw = d.preIngenieria?.inversorKw ?? d.sistema?.inversorKw ?? d.unifilar?.inversorKw ?? null;
  const partes = [
    paneles ? `${paneles} paneles${panelW ? ` de ${panelW} W` : ""}` : null,
    inversorKw ? `inversor de ${inversorKw} kW${d.preIngenieria?.inversor ? ` (${d.preIngenieria.inversor})` : ""}` : null,
  ].filter(Boolean);
  return { texto: partes.length ? partes.join("; ") : null, paneles, panelW, inversorKw };
}

/**
 * Crea el lead de ampliación de un proyecto (o de su raíz, si es una
 * ampliación). Si ya hay uno abierto para esa obra, devuelve ese: no se
 * duplica.
 */
export async function crearLeadDeAmpliacion(projectId: string, actor: LeadActor, notas?: string | null) {
  const raiz = await resolveRootProject(projectId);
  if (!raiz) throw notFound("PROJECT_NOT_FOUND", "Proyecto no encontrado");
  const abierto = await prisma.salesLead.findFirst({
    where: { ampliacionDeProjectId: raiz.id, deletedAt: null, convertedToProjectId: null, stage: { not: "CERRADO_PERDIDO" } },
  });
  if (abierto) return { lead: abierto, nuevo: false };

  const p = await prisma.project.findUniqueOrThrow({
    where: { id: raiz.id },
    select: {
      code: true, clientName: true, clientEmail: true, clientPhone: true, clientAddress: true,
      salespersonId: true, contactoId: true, empresaId: true,
      convertedLeads: { where: { deletedAt: null }, select: { tipoCliente: true, uteBillMonthlyUsd: true, roofType: true }, take: 1 },
    },
  });
  const origen = p.convertedLeads[0];
  const instalado = await instaladoDe(raiz.id);
  const lead = await crearLead({
    data: {
      clientName: p.clientName,
      clientEmail: p.clientEmail,
      clientPhone: p.clientPhone,
      address: p.clientAddress,
      tipoCliente: origen?.tipoCliente ?? ProposalVariante.RESIDENCIAL,
      uteBillMonthlyUsd: origen?.uteBillMonthlyUsd ? Number(origen.uteBillMonthlyUsd) : undefined,
      roofType: origen?.roofType ?? undefined,
      notes: [`Ampliación de ${p.code}.`, instalado.texto ? `Tiene instalado: ${instalado.texto}.` : null, notas?.trim() || null]
        .filter(Boolean)
        .join(" "),
      origen: OrigenLead.CLIENTE_EXISTENTE,
      assignedToId: p.salespersonId ?? actor.id,
      contactoId: p.contactoId,
      empresaId: p.empresaId,
    },
    actor,
    metadata: { ampliacionDe: raiz.id },
  });
  const conVinculo = await prisma.salesLead.update({ where: { id: lead.id }, data: { ampliacionDeProjectId: raiz.id } });
  return { lead: conVinculo, nuevo: true };
}
