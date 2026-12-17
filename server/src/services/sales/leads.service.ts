// Operaciones sobre leads comerciales.
//
// Existe para que la API HTTP y el conector MCP compartan una sola
// implementación: las reglas de negocio (auto-completado de fechas al cambiar
// de etapa, el motivo de pérdida obligatorio, la traza en el historial) tienen
// que ser las mismas se entre por donde se entre.
//
// Cada función recibe un `actor` —quién la ejecuta— y un `metadata` opcional
// que viaja a la auditoría. El conector lo usa para marcar `source: "mcp"`.

import { AuditAction, AuditEntityType, LineaNegocio, OrigenLead, Prisma, ProposalVariante, SalesStage } from "@prisma/client";

import { prisma } from "../../lib/prisma.js";
import { createAuditEntriesForChanges, createAuditEntry } from "../audit.service.js";
import { congelarComisionAlGanar } from "../commission/commission.service.js";
import { resolverVinculo } from "../crm/contactos.service.js";
import { badRequest, notFound } from "../../utils/errors.js";
import { diaUruguayIso } from "../../utils/uruguay.js";
import { normalizarOrigen, ORIGEN_LEAD_LABEL } from "./origen-lead.js";

export interface LeadActor {
  id: string;
  name: string;
  /** Solo se usa para la carga manual de comisión; el congelado automático no lo mira. */
  role?: string;
}

/** Metadata que se adjunta a cada entrada de auditoría. */
export type LeadAuditMetadata = Prisma.InputJsonValue | null | undefined;

// ── Código ─────────────────────────────────────────────────────────────────

/** Siguiente código libre del año, con el formato `LEAD-2026-007`. */
export async function generateLeadCode(): Promise<string> {
  const year = new Date().getUTCFullYear();
  const prefix = `LEAD-${year}-`;

  const leads = await prisma.salesLead.findMany({
    where: { code: { startsWith: prefix } },
    select: { code: true },
  });

  const maxSequence = leads.reduce((max, lead) => {
    const parsed = Number(lead.code.split("-")[2]);
    return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
  }, 0);

  return `${prefix}${String(maxSequence + 1).padStart(3, "0")}`;
}

// ── Búsqueda ───────────────────────────────────────────────────────────────

/**
 * Ids de leads cuyo teléfono contiene estos dígitos, ignorando espacios,
 * guiones y paréntesis.
 *
 * Va en SQL crudo porque Prisma no puede normalizar una columna dentro del
 * `where`: un `contains` común no encuentra "099 123 456" buscando "099123456",
 * que es justo como se dicta un número de memoria.
 */
async function findLeadIdsByPhoneDigits(digits: string): Promise<string[]> {
  const rows = await prisma.$queryRaw<Array<{ id: string }>>`
    SELECT id FROM sales_leads
    WHERE "deletedAt" IS NULL
      AND regexp_replace(COALESCE("clientPhone", ''), '\D', '', 'g') LIKE ${`%${digits}%`}
    LIMIT 100
  `;
  return rows.map((r) => r.id);
}

/**
 * Construye el filtro de texto libre. Busca por nombre, dirección, email,
 * código y teléfono.
 *
 * El teléfono solo entra si hay al menos 6 dígitos: con menos, cualquier número
 * suelto de una dirección devolvería medio padrón.
 */
export async function buildLeadSearchFilter(
  query: string,
): Promise<Prisma.SalesLeadWhereInput | null> {
  const q = query.trim();
  if (!q) return null;

  const or: Prisma.SalesLeadWhereInput[] = [
    { clientName: { contains: q, mode: "insensitive" } },
    { address: { contains: q, mode: "insensitive" } },
    { clientEmail: { contains: q, mode: "insensitive" } },
    { code: { contains: q, mode: "insensitive" } },
  ];

  const digits = q.replace(/\D/g, "");
  if (digits.length >= 6) {
    const ids = await findLeadIdsByPhoneDigits(digits);
    if (ids.length > 0) or.push({ id: { in: ids } });
  }

  return { OR: or };
}

export const LINEA_NEGOCIO_LABEL: Record<LineaNegocio, string> = {
  FOTOVOLTAICA: "Fotovoltaica",
  MOVILIDAD_ELECTRICA: "Movilidad eléctrica",
};

// ── Alta ───────────────────────────────────────────────────────────────────

export interface CrearLeadInput {
  clientName: string;
  tipoCliente?: ProposalVariante;
  clientEmail?: string | null;
  clientPhone?: string | null;
  address?: string | null;
  estimatedKwp?: number | null;
  estimatedBudgetUsd?: number | null;
  uteBillMonthlyUsd?: number | null;
  roofType?: string | null;
  notes?: string | null;
  assignedToId?: string | null;
  leadCreatedAt?: string | null;
  /** "¿Cómo nos conoció?". Opcional acá: la pantalla lo exige, la API y el conector no. */
  origen?: OrigenLead | null;
  origenDetalle?: string | null;
  /** Fotovoltaica por defecto. Movilidad eléctrica queda fuera de indicadores y métricas. */
  lineaNegocio?: LineaNegocio;
  /** CRM: si no vienen, se buscan o crean a partir del nombre, el teléfono y el mail. */
  contactoId?: string | null;
  empresaId?: string | null;
}

export async function crearLead(params: {
  data: CrearLeadInput;
  actor: LeadActor;
  metadata?: LeadAuditMetadata;
}) {
  const { data, actor } = params;
  // Valida antes de consumir un código: OTRO sin detalle no se guarda.
  const origen = normalizarOrigen(data);
  const code = await generateLeadCode();
  const vinculo =
    data.contactoId || data.empresaId
      ? { contactoId: data.contactoId ?? null, empresaId: data.empresaId ?? null }
      : await resolverVinculo(
          {
            nombre: data.clientName,
            telefono: data.clientPhone,
            email: data.clientEmail,
            esEmpresa: data.tipoCliente === ProposalVariante.EMPRESA,
          },
          actor.id,
        );

  const lead = await prisma.salesLead.create({
    data: {
      code,
      ...vinculo,
      clientName: data.clientName,
      tipoCliente: data.tipoCliente ?? ProposalVariante.RESIDENCIAL,
      clientEmail: data.clientEmail ?? null,
      clientPhone: data.clientPhone ?? null,
      address: data.address ?? null,
      estimatedKwp: data.estimatedKwp ? new Prisma.Decimal(data.estimatedKwp) : null,
      estimatedBudgetUsd: data.estimatedBudgetUsd
        ? new Prisma.Decimal(data.estimatedBudgetUsd)
        : null,
      uteBillMonthlyUsd: data.uteBillMonthlyUsd
        ? new Prisma.Decimal(data.uteBillMonthlyUsd)
        : null,
      roofType: data.roofType ?? null,
      notes: data.notes ?? null,
      assignedToId: data.assignedToId ?? null,
      origen: origen.origen ?? null,
      origenDetalle: origen.origenDetalle ?? null,
      lineaNegocio: data.lineaNegocio ?? LineaNegocio.FOTOVOLTAICA,
      // Fecha de alta comercial. Si vino explícita (cargar un lead viejo con su
      // fecha real), se respeta; si no, ahora.
      leadCreatedAt: data.leadCreatedAt ? new Date(data.leadCreatedAt) : new Date(),
      createdById: actor.id,
    },
  });

  await prisma.salesActivity.create({
    data: {
      leadId: lead.id,
      userId: actor.id,
      toStage: lead.stage,
      action: "lead_created",
      notes: `Lead creado por ${actor.name}`,
    },
  });

  await createAuditEntry({
    entityType: AuditEntityType.lead,
    entityId: lead.id,
    userId: actor.id,
    action: AuditAction.lead_created,
    description: `Creó lead '${lead.clientName}' con código ${lead.code}`,
    metadata: params.metadata,
  });

  return lead;
}

// ── Edición ────────────────────────────────────────────────────────────────

export interface EditarLeadInput extends Partial<CrearLeadInput> {
  proposalSentAt?: string | null;
  visitScheduledAt?: string | null;
  visitCompletedAt?: string | null;
  closedAt?: string | null;
}

function toDateOrNull(value: string | null | undefined): Date | null {
  return value ? new Date(value) : null;
}

/** Etiquetas de auditoría de los campos que no son fechas pero conviene nombrar. */
const CAMPO_LABEL: Record<string, string> = {
  origen: "cómo nos conoció",
  origenDetalle: "el detalle de cómo nos conoció",
  lineaNegocio: "la línea de negocio",
  assignedToId: "el asesor",
};

const FECHA_LABEL: Record<string, string> = {
  leadCreatedAt: "la fecha de alta",
  proposalSentAt: "la fecha de propuesta enviada",
  visitScheduledAt: "la fecha de visita agendada",
  visitCompletedAt: "la fecha de visita realizada",
  closedAt: "la fecha de cierre",
};

/** "15/06/2026" en hora de Uruguay, para las descripciones de auditoría. */
function fechaUruguayCorta(iso: string): string {
  const [a, m, d] = diaUruguayIso(new Date(iso)).split("-");
  return `${d}/${m}/${a}`;
}

export async function editarLead(params: {
  leadId: string;
  data: EditarLeadInput;
  actor: LeadActor;
  metadata?: LeadAuditMetadata;
}) {
  const { leadId, data, actor } = params;

  const existing = await prisma.salesLead.findFirst({
    where: { id: leadId, deletedAt: null },
  });
  if (!existing) throw notFound("LEAD_NOT_FOUND", "Lead no encontrado");

  const origen = normalizarOrigen(data, existing);

  const lead = await prisma.salesLead.update({
    where: { id: leadId },
    data: {
      ...origen,
      ...(data.clientName !== undefined && { clientName: data.clientName }),
      ...(data.clientEmail !== undefined && { clientEmail: data.clientEmail }),
      ...(data.clientPhone !== undefined && { clientPhone: data.clientPhone }),
      ...(data.address !== undefined && { address: data.address }),
      ...(data.estimatedKwp !== undefined && {
        estimatedKwp: data.estimatedKwp ? new Prisma.Decimal(data.estimatedKwp) : null,
      }),
      ...(data.estimatedBudgetUsd !== undefined && {
        estimatedBudgetUsd: data.estimatedBudgetUsd
          ? new Prisma.Decimal(data.estimatedBudgetUsd)
          : null,
      }),
      ...(data.uteBillMonthlyUsd !== undefined && {
        uteBillMonthlyUsd: data.uteBillMonthlyUsd
          ? new Prisma.Decimal(data.uteBillMonthlyUsd)
          : null,
      }),
      ...(data.roofType !== undefined && { roofType: data.roofType }),
      ...(data.tipoCliente !== undefined && { tipoCliente: data.tipoCliente }),
      ...(data.lineaNegocio !== undefined && { lineaNegocio: data.lineaNegocio }),
      ...(data.notes !== undefined && { notes: data.notes }),
      ...(data.assignedToId !== undefined && { assignedToId: data.assignedToId }),
      ...(data.leadCreatedAt !== undefined && { leadCreatedAt: toDateOrNull(data.leadCreatedAt) }),
      ...(data.proposalSentAt !== undefined && { proposalSentAt: toDateOrNull(data.proposalSentAt) }),
      ...(data.visitScheduledAt !== undefined && {
        visitScheduledAt: toDateOrNull(data.visitScheduledAt),
      }),
      ...(data.visitCompletedAt !== undefined && {
        visitCompletedAt: toDateOrNull(data.visitCompletedAt),
      }),
      ...(data.closedAt !== undefined && { closedAt: toDateOrNull(data.closedAt) }),
    },
  });

  // El asesor se guarda por id: para el historial, el nombre de cada uno.
  const idsAsesor = [existing.assignedToId, lead.assignedToId].filter((id): id is string => Boolean(id));
  const nombreAsesor = new Map(
    idsAsesor.length
      ? (await prisma.user.findMany({ where: { id: { in: idsAsesor } }, select: { id: true, name: true } })).map((u) => [u.id, u.name])
      : [],
  );

  await createAuditEntriesForChanges({
    entityType: AuditEntityType.lead,
    entityId: lead.id,
    userId: actor.id,
    oldData: existing,
    newData: {
      ...existing,
      clientName: lead.clientName,
      clientEmail: lead.clientEmail,
      clientPhone: lead.clientPhone,
      address: lead.address,
      estimatedKwp: lead.estimatedKwp,
      estimatedBudgetUsd: lead.estimatedBudgetUsd,
      uteBillMonthlyUsd: lead.uteBillMonthlyUsd,
      roofType: lead.roofType,
      tipoCliente: lead.tipoCliente,
      notes: lead.notes,
      assignedToId: lead.assignedToId,
      origen: lead.origen,
      origenDetalle: lead.origenDetalle,
      lineaNegocio: lead.lineaNegocio,
      // Las fechas del proceso también quedan auditadas: se pueden corregir a
      // mano y cambian las métricas.
      leadCreatedAt: lead.leadCreatedAt,
      proposalSentAt: lead.proposalSentAt,
      visitScheduledAt: lead.visitScheduledAt,
      visitCompletedAt: lead.visitCompletedAt,
      closedAt: lead.closedAt,
    },
    labels: { ...CAMPO_LABEL, ...FECHA_LABEL },
    formatter: ({ field, label, oldValue, newValue }) => {
      const fmt = (v: string | null) =>
        !v
          ? v
          : field in FECHA_LABEL
            ? fechaUruguayCorta(v)
            : field === "assignedToId"
              ? (nombreAsesor.get(v) ?? v)
              : field === "origen"
              ? (ORIGEN_LEAD_LABEL[v as OrigenLead] ?? v)
              : field === "lineaNegocio"
                ? (LINEA_NEGOCIO_LABEL[v as LineaNegocio] ?? v)
                : v;
      const vacio = field === "assignedToId" ? "sin asignar" : "vacío";
      return `Actualizó ${label} del lead '${existing.clientName}' de ${fmt(oldValue) ?? vacio} a ${fmt(newValue) ?? vacio}`;
    },
    metadata: params.metadata,
  });

  return lead;
}

// ── Cambio de etapa ────────────────────────────────────────────────────────

export async function moverEtapaLead(params: {
  leadId: string;
  stage: SalesStage;
  notes?: string | null;
  lostReason?: string | null;
  actor: LeadActor;
  metadata?: LeadAuditMetadata;
}) {
  const { leadId, stage, actor } = params;

  const existing = await prisma.salesLead.findFirst({
    where: { id: leadId, deletedAt: null },
  });
  if (!existing) throw notFound("LEAD_NOT_FOUND", "Lead no encontrado");

  if (stage === SalesStage.CERRADO_PERDIDO && !params.lostReason?.trim()) {
    throw badRequest("LOST_REASON_REQUIRED", "Debés indicar el motivo de pérdida");
  }

  const isClosed = stage === SalesStage.CERRADO_GANADO || stage === SalesStage.CERRADO_PERDIDO;

  // Fechas que se completan solas al cambiar de etapa:
  //  - AGENDAR_VISITA completa la fecha de visita agendada SI está vacía. Si el
  //    usuario ya la cargó a mano, no se pisa.
  //  - VISITADO completa la fecha de visita realizada, con el mismo criterio.
  //  - Cerrar (ganado o perdido) SIEMPRE pisa la fecha de cierre: si el lead se
  //    reabre y se vuelve a cerrar, queda la última real.
  // Ninguna otra etapa toca fechas, y volver atrás no borra la de cierre.
  // Reconfirmar la misma etapa NO es un hito nuevo: mover un lead de Visitado a
  // Visitado no significa que se lo haya visitado hoy otra vez. Sin esta guarda,
  // reconfirmar una etapa vieja estampa la fecha de hoy sobre un hito que
  // ocurrió semanas atrás, y queda peor que el campo vacío.
  const cambioDeEtapa = existing.stage !== stage;

  const dateAutoFills: { visitScheduledAt?: Date; visitCompletedAt?: Date; closedAt?: Date } = {};
  if (cambioDeEtapa && stage === SalesStage.AGENDAR_VISITA && !existing.visitScheduledAt) {
    dateAutoFills.visitScheduledAt = new Date();
  }
  // No pisa un valor cargado a mano: la visita pudo hacerse días antes de que
  // alguien moviera el lead de etapa, y esa fecha real vale más que la de hoy.
  if (cambioDeEtapa && stage === SalesStage.VISITADO && !existing.visitCompletedAt) {
    dateAutoFills.visitCompletedAt = new Date();
  }
  // El cierre sí se re-sella aunque la etapa no cambie: pasar de ganado a ganado
  // es raro, pero si ocurre, la fecha del último cierre sigue siendo la correcta.
  if (isClosed) {
    dateAutoFills.closedAt = new Date();
  }

  const updatedLead = await prisma.salesLead.update({
    where: { id: leadId },
    data: {
      stage,
      notes: params.notes !== undefined ? params.notes : existing.notes,
      lostReason:
        stage === SalesStage.CERRADO_PERDIDO ? (params.lostReason ?? null) : existing.lostReason,
      ...dateAutoFills,
    },
  });

  await prisma.salesActivity.create({
    data: {
      leadId: updatedLead.id,
      userId: actor.id,
      fromStage: existing.stage,
      toStage: stage,
      action: "stage_changed",
      notes: params.notes ?? null,
    },
  });

  await createAuditEntry({
    entityType: AuditEntityType.lead,
    entityId: updatedLead.id,
    userId: actor.id,
    action: AuditAction.lead_stage_changed,
    fieldChanged: "stage",
    oldValue: existing.stage,
    newValue: stage,
    description: `Movió el lead '${existing.clientName}' de ${existing.stage} a ${stage}`,
    metadata: params.metadata,
  });

  // Ganar la venta congela la comisión sola, con la última propuesta publicada
  // (ver `congelarComisionAlGanar`). El modal de comisión queda para cambiar la
  // propuesta elegida, no para que el registro exista.
  if (stage === SalesStage.CERRADO_GANADO) {
    await congelarComisionAlGanar({ leadId, userId: actor.id, userRole: actor.role ?? "" });
  }

  if (stage === SalesStage.CERRADO_PERDIDO) {
    await createAuditEntry({
      entityType: AuditEntityType.lead,
      entityId: updatedLead.id,
      userId: actor.id,
      action: AuditAction.updated,
      fieldChanged: "lostReason",
      oldValue: existing.lostReason,
      newValue: params.lostReason ?? null,
      description: `Registró motivo de pérdida para el lead '${existing.clientName}'`,
      metadata: params.metadata,
    });
  }

  return { lead: updatedLead, previousStage: existing.stage };
}

// ── Comentario ─────────────────────────────────────────────────────────────

export async function comentarLead(params: {
  leadId: string;
  content: string;
  actor: LeadActor;
  metadata?: LeadAuditMetadata;
}) {
  const { leadId, content, actor } = params;

  const lead = await prisma.salesLead.findFirst({
    where: { id: leadId, deletedAt: null },
    select: { id: true, clientName: true, convertedToProjectId: true },
  });
  if (!lead) throw notFound("LEAD_NOT_FOUND", "Lead no encontrado");

  const comment = await prisma.comment.create({
    data: {
      content,
      authorId: actor.id,
      // Si el lead ya se convirtió, el comentario cuelga también del proyecto,
      // para que se vea de los dos lados.
      projectId: lead.convertedToProjectId ?? null,
      leadId: lead.id,
    },
    include: { author: { select: { id: true, name: true } } },
  });

  await createAuditEntry({
    entityType: AuditEntityType.comment,
    entityId: comment.id,
    projectId: comment.projectId,
    userId: actor.id,
    action: AuditAction.comment_added,
    description: `Comentó en el lead '${lead.clientName}'`,
    metadata: params.metadata,
  });

  return comment;
}
