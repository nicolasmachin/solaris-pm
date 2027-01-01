import { DISPARADOR_TICKET_ABIERTO, emitirHecho } from "../avisos/emitir.js";
import {
  AuditAction,
  AuditEntityType,
  NotificationType,
  type Prisma,
  TicketEstado,
  TicketPrioridad,
  TraspasoTipo,
} from "@prisma/client";

import { prisma } from "../../lib/prisma.js";
import { badRequest, notFound } from "../../utils/errors.js";
import { createAuditEntry } from "../audit.service.js";
import { createNotification } from "../notification.service.js";
import { usuariosPorRol } from "../usuarios-por-rol.js";
import { crearTraspaso } from "../traspasos/traspasos.service.js";
import { AREA_ROLES } from "../traspasos/catalogo.js";

type TicketWithComments = Prisma.TicketGetPayload<{ include: { comentarios: true } }>;

// Áreas técnicas válidas para derivar un ticket (coinciden con el ruteo T9 en
// destinatarios.ts, que espera payload.areaDerivada = INGENIERIA | OPERACIONES).
const AREAS_DERIVABLES = ["INGENIERIA", "OPERACIONES"] as const;
export type AreaDerivable = (typeof AREAS_DERIVABLES)[number];
export function esAreaDerivable(v: string): v is AreaDerivable {
  return (AREAS_DERIVABLES as readonly string[]).includes(v);
}

// Resuelve nombres de usuario para los ids involucrados en un ticket (sin
// relación en el modelo; lookup puntual como en ProjectNonMaterialCost).
async function resolveUserNames(ids: Array<string | null | undefined>): Promise<Map<string, string>> {
  const unique = [...new Set(ids.filter((x): x is string => !!x))];
  if (unique.length === 0) return new Map();
  const users = await prisma.user.findMany({
    where: { id: { in: unique } },
    select: { id: true, name: true },
  });
  return new Map(users.map((u) => [u.id, u.name]));
}

export async function serializeTicket(
  t: TicketWithComments,
  opts: { includeInternalComments: boolean },
) {
  const comentarios = [...t.comentarios]
    .filter((c) => (opts.includeInternalComments ? true : !c.esInterno))
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  const names = await resolveUserNames([
    t.creadoPorId,
    t.asignadoAId,
    t.resueltoPorId,
    ...comentarios.map((c) => c.autorId),
  ]);
  // El caso de Soporte es interno: el portal del cliente no lo ve.
  const soporteCaso =
    opts.includeInternalComments && t.soporteCasoId
      ? await prisma.soporteCaso.findUnique({ where: { id: t.soporteCasoId }, select: { id: true, titulo: true, estado: true } })
      : null;
  return {
    id: t.id,
    projectId: t.projectId,
    soporteCaso,
    titulo: t.titulo,
    descripcion: t.descripcion,
    estado: t.estado,
    prioridad: t.prioridad,
    areaDerivada: t.areaDerivada,
    area: t.areaDerivada === "INGENIERIA" || t.areaDerivada === "OPERACIONES" ? t.areaDerivada : "EXPERIENCIA_SOLAR",
    origenCliente: t.origenCliente,
    creadoPorId: t.creadoPorId,
    creadoPorNombre: names.get(t.creadoPorId) ?? null,
    asignadoAId: t.asignadoAId,
    asignadoANombre: t.asignadoAId ? names.get(t.asignadoAId) ?? null : null,
    resueltoEn: t.resueltoEn?.toISOString() ?? null,
    resueltoPorNombre: t.resueltoPorId ? names.get(t.resueltoPorId) ?? null : null,
    cerradoEn: t.cerradoEn?.toISOString() ?? null,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
    comentarios: comentarios.map((c) => ({
      id: c.id,
      autorId: c.autorId,
      autorNombre: names.get(c.autorId) ?? null,
      contenido: c.contenido,
      esInterno: c.esInterno,
      createdAt: c.createdAt.toISOString(),
    })),
  };
}

async function loadTicket(id: string): Promise<TicketWithComments> {
  const t = await prisma.ticket.findFirst({
    where: { id, deletedAt: null },
    include: { comentarios: true },
  });
  if (!t) throw notFound("TICKET_NOT_FOUND", "Ticket no encontrado");
  return t;
}

export async function crearTicket(params: {
  projectId: string;
  titulo: string;
  descripcion: string;
  prioridad?: TicketPrioridad;
  creadoPorId: string;
  origenCliente?: boolean;
  /** El caso de la mesa de Soporte del que nace. */
  soporteCasoId?: string | null;
}): Promise<TicketWithComments> {
  const project = await prisma.project.findFirst({
    where: { id: params.projectId, deletedAt: null },
    select: { id: true },
  });
  if (!project) throw notFound("PROJECT_NOT_FOUND", "Proyecto no encontrado");

  const ticket = await prisma.ticket.create({
    data: {
      projectId: params.projectId,
      titulo: params.titulo,
      descripcion: params.descripcion,
      prioridad: params.prioridad ?? TicketPrioridad.MEDIA,
      creadoPorId: params.creadoPorId,
      origenCliente: params.origenCliente ?? false,
      // Solo si el caso existe y es de ese proyecto: si no, el reclamo nace igual, suelto.
      soporteCasoId: params.soporteCasoId
        ? ((await prisma.soporteCaso.findFirst({ where: { id: params.soporteCasoId, projectId: params.projectId }, select: { id: true } }))?.id ?? null)
        : null,
    },
    include: { comentarios: true },
  });

  await createAuditEntry({
    entityType: AuditEntityType.ticket,
    entityId: ticket.id,
    projectId: ticket.projectId,
    userId: params.creadoPorId,
    action: AuditAction.created,
    description: `Ticket abierto: ${params.titulo}${params.origenCliente ? " (desde el portal)" : ""}`,
  });

  // Un reclamo del cliente se responde el mismo día hábil: Experiencia Solar se
  // tiene que enterar en el momento, no en el resumen de la mañana siguiente.
  if (params.origenCliente) await avisarReclamoNuevo(ticket);
  // Abierto por el equipo: el aviso automático al cliente (mail, si tiene), si
  // está configurado y activo en Administración → Avisos automáticos.
  else {
    const app = process.env.PUBLIC_APP_URL || "https://app.voltia.com.uy";
    emitirHecho({
      disparador: DISPARADOR_TICKET_ABIERTO,
      projectId: ticket.projectId,
      ref: ticket.id,
      datosFijos: { "ticket.titulo": ticket.titulo, "ticket.link": `${app}/portal/tickets/${ticket.id}` },
    });
  }

  return ticket;
}

async function avisarReclamoNuevo(ticket: TicketWithComments) {
  try {
    const project = await prisma.project.findUnique({
      where: { id: ticket.projectId },
      select: { clientName: true },
    });
    for (const u of await usuariosPorRol("EXPERIENCIA_SOLAR")) {
      await createNotification({
        userId: u.id,
        projectId: ticket.projectId,
        type: NotificationType.ticket_actualizado,
        title: `Reclamo nuevo de ${project?.clientName ?? "un cliente"}`,
        message: `"${ticket.titulo}". Se responde el mismo día hábil.`,
        link: "/soporte/tickets",
      });
    }
  } catch (err) {
    console.error("[tickets] no se pudo avisar el reclamo nuevo:", err);
  }
}

export async function agregarComentario(params: {
  ticketId: string;
  autorId: string;
  contenido: string;
  esInterno?: boolean;
}): Promise<TicketWithComments> {
  const ticket = await loadTicket(params.ticketId);
  await prisma.ticketComment.create({
    data: {
      ticketId: ticket.id,
      autorId: params.autorId,
      contenido: params.contenido,
      esInterno: params.esInterno ?? false,
    },
  });

  await createAuditEntry({
    entityType: AuditEntityType.ticket,
    entityId: ticket.id,
    projectId: ticket.projectId,
    userId: params.autorId,
    action: AuditAction.comment_added,
    description: `Comentario en ticket "${ticket.titulo}"${params.esInterno ? " (interno)" : ""}`,
  });

  // Si un interno comenta (no interno) un ticket abierto por el cliente, avisarle in-app.
  if (!params.esInterno && ticket.origenCliente && params.autorId !== ticket.creadoPorId) {
    await notifyCliente(ticket, "Te respondimos tu reclamo", `"${ticket.titulo}" tiene una respuesta.`);
  }

  return loadTicket(params.ticketId);
}

export async function derivarTicket(params: {
  ticketId: string;
  areaDerivada: AreaDerivable;
  actorUserId: string;
}): Promise<TicketWithComments> {
  const ticket = await loadTicket(params.ticketId);
  if (ticket.estado === TicketEstado.RESUELTO || ticket.estado === TicketEstado.CERRADO) {
    throw badRequest("TICKET_ESTADO_INVALIDO", "No se puede derivar un ticket resuelto o cerrado.");
  }

  await prisma.ticket.update({
    where: { id: ticket.id },
    data: { estado: TicketEstado.DERIVADO, areaDerivada: params.areaDerivada },
  });

  await createAuditEntry({
    entityType: AuditEntityType.ticket,
    entityId: ticket.id,
    projectId: ticket.projectId,
    userId: params.actorUserId,
    action: AuditAction.status_changed,
    description: `Ticket derivado a ${params.areaDerivada}`,
  });

  // Dispara T9 (→ área técnica + Gerente/ADMIN). Aparece en Pendientes.
  await crearTraspaso({
    tipo: TraspasoTipo.T9_TICKET_DERIVADO,
    projectId: ticket.projectId,
    actorUserId: params.actorUserId,
    payload: { areaDerivada: params.areaDerivada, ticketId: ticket.id },
  });

  return loadTicket(params.ticketId);
}

export async function marcarEnProgreso(params: {
  ticketId: string;
  actorUserId: string;
}): Promise<TicketWithComments> {
  const ticket = await loadTicket(params.ticketId);
  if (ticket.estado === TicketEstado.CERRADO) {
    throw badRequest("TICKET_ESTADO_INVALIDO", "El ticket ya está cerrado.");
  }
  await prisma.ticket.update({
    where: { id: ticket.id },
    data: { estado: TicketEstado.EN_PROGRESO },
  });
  await createAuditEntry({
    entityType: AuditEntityType.ticket,
    entityId: ticket.id,
    projectId: ticket.projectId,
    userId: params.actorUserId,
    action: AuditAction.status_changed,
    description: "Ticket en progreso",
  });
  return loadTicket(params.ticketId);
}

export async function resolverTicket(params: {
  ticketId: string;
  actorUserId: string;
}): Promise<TicketWithComments> {
  const ticket = await loadTicket(params.ticketId);
  if (ticket.estado === TicketEstado.CERRADO) {
    throw badRequest("TICKET_ESTADO_INVALIDO", "El ticket ya está cerrado.");
  }

  await prisma.ticket.update({
    where: { id: ticket.id },
    data: { estado: TicketEstado.RESUELTO, resueltoEn: new Date(), resueltoPorId: params.actorUserId },
  });

  await createAuditEntry({
    entityType: AuditEntityType.ticket,
    entityId: ticket.id,
    projectId: ticket.projectId,
    userId: params.actorUserId,
    action: AuditAction.status_changed,
    description: "Ticket resuelto",
  });

  // Dispara T10 (→ Experiencia Solar). Aparece en Pendientes.
  await crearTraspaso({
    tipo: TraspasoTipo.T10_TICKET_RESUELTO,
    projectId: ticket.projectId,
    actorUserId: params.actorUserId,
    payload: { ticketId: ticket.id },
  });

  if (ticket.origenCliente) {
    await notifyCliente(ticket, "Tu reclamo quedó resuelto", `"${ticket.titulo}" fue marcado como resuelto.`);
  }

  return loadTicket(params.ticketId);
}

export async function cerrarTicket(params: {
  ticketId: string;
  actorUserId: string;
}): Promise<TicketWithComments> {
  const ticket = await loadTicket(params.ticketId);
  await prisma.ticket.update({
    where: { id: ticket.id },
    data: { estado: TicketEstado.CERRADO, cerradoEn: new Date() },
  });
  await createAuditEntry({
    entityType: AuditEntityType.ticket,
    entityId: ticket.id,
    projectId: ticket.projectId,
    userId: params.actorUserId,
    action: AuditAction.status_changed,
    description: "Ticket cerrado",
  });
  return loadTicket(params.ticketId);
}

export async function actualizarTicket(params: {
  ticketId: string;
  titulo?: string;
  descripcion?: string;
  prioridad?: TicketPrioridad;
  actorUserId: string;
}): Promise<TicketWithComments> {
  const ticket = await loadTicket(params.ticketId);

  const data: Prisma.TicketUpdateInput = {};
  if (params.titulo !== undefined) data.titulo = params.titulo;
  if (params.descripcion !== undefined) data.descripcion = params.descripcion;
  if (params.prioridad !== undefined) data.prioridad = params.prioridad;
  if (Object.keys(data).length === 0) return ticket;

  await prisma.ticket.update({ where: { id: ticket.id }, data });

  await createAuditEntry({
    entityType: AuditEntityType.ticket,
    entityId: ticket.id,
    projectId: ticket.projectId,
    userId: params.actorUserId,
    action: AuditAction.updated,
    description: `Ticket editado: "${params.titulo ?? ticket.titulo}"`,
  });

  return loadTicket(params.ticketId);
}

export async function eliminarTicket(params: {
  ticketId: string;
  actorUserId: string;
}): Promise<void> {
  const ticket = await loadTicket(params.ticketId);

  await prisma.ticket.update({
    where: { id: ticket.id },
    data: { deletedAt: new Date() },
  });

  await createAuditEntry({
    entityType: AuditEntityType.ticket,
    entityId: ticket.id,
    projectId: ticket.projectId,
    userId: params.actorUserId,
    action: AuditAction.deleted,
    description: `Ticket eliminado: "${ticket.titulo}"`,
  });
}

// Aviso in-app al cliente (NUNCA email — guardrail). userId = creador del ticket.
async function notifyCliente(ticket: TicketWithComments, title: string, message: string) {
  try {
    await createNotification({
      userId: ticket.creadoPorId,
      projectId: ticket.projectId,
      type: NotificationType.ticket_actualizado,
      title,
      message,
      // Lleva al reclamo (también al tocar el aviso push en el celular).
      link: `/portal/tickets/${ticket.id}`,
    });
  } catch (err) {
    console.error("[tickets] no se pudo notificar al cliente:", err);
  }
}

// ─── Asignación: área + persona (como "grupo + agente" en Zendesk o Freshdesk) ─
//
// Pedido de Nicolás (20-dic-2026). Todo ticket está en un área: Experiencia
// Solar por defecto (`areaDerivada` vacío), o derivado a Ingeniería u
// Operaciones. Dentro del área puede tener una persona a cargo
// (`asignadoAId`), que tiene que ser de esa área (o ADMIN). Elegir a una
// persona de otra área lleva el ticket a esa área. Sin persona, lo ve toda el
// área.

export const AREAS_TICKET = ["EXPERIENCIA_SOLAR", "INGENIERIA", "OPERACIONES"] as const;
export type AreaTicket = (typeof AREAS_TICKET)[number];
export const AREA_TICKET_LABEL: Record<AreaTicket, string> = {
  EXPERIENCIA_SOLAR: "Experiencia Solar",
  INGENIERIA: "Ingeniería",
  OPERACIONES: "Operaciones",
};

/** Roles de cada área de tickets (los de AREA_ROLES de traspasos). ADMIN puede estar en cualquiera. */
export function rolesDeArea(area: AreaTicket): string[] {
  return AREA_ROLES[area] ?? [];
}

/** El área de un rol, para inferirla al elegir a una persona. null = ADMIN u otro rol sin área de tickets. */
export function areaDeRol(rol: string): AreaTicket | null {
  return AREAS_TICKET.find((a) => rolesDeArea(a).includes(rol)) ?? null;
}

export const areaDelTicket = (t: { areaDerivada: string | null }): AreaTicket =>
  t.areaDerivada === "INGENIERIA" || t.areaDerivada === "OPERACIONES" ? t.areaDerivada : "EXPERIENCIA_SOLAR";

/** Quién puede tener un ticket de esa área: sus roles y ADMIN. */
export async function personasDeArea(area: AreaTicket) {
  return prisma.user.findMany({
    where: { deletedAt: null, role: { name: { in: [...rolesDeArea(area), "ADMIN"] } } },
    select: { id: true, name: true, role: { select: { name: true } } },
    orderBy: { name: "asc" },
  });
}

/**
 * Cambia el área y/o la persona. `asignadoAId`: undefined = no tocar, null =
 * sacar a la persona (queda para toda el área). Lo que no cambia no se toca.
 */
export async function asignarTicket(params: {
  ticketId: string;
  area?: AreaTicket;
  asignadoAId?: string | null;
  actorUserId: string;
}): Promise<TicketWithComments> {
  const ticket = await loadTicket(params.ticketId);
  if (ticket.estado === TicketEstado.CERRADO) throw badRequest("TICKET_CERRADO", "El ticket está cerrado.");

  const actual = areaDelTicket(ticket);
  let area = params.area ?? actual;
  let persona: { id: string; name: string; rol: string } | null = null;
  if (params.asignadoAId) {
    const u = await prisma.user.findFirst({
      where: { id: params.asignadoAId, deletedAt: null },
      select: { id: true, name: true, role: { select: { name: true } } },
    });
    if (!u) throw badRequest("PERSONA_NO_EXISTE", "Esa persona no existe.");
    persona = { id: u.id, name: u.name, rol: u.role.name };
    // Elegir a una persona de otra área lleva el ticket a su área.
    if (!params.area) area = areaDeRol(persona.rol) ?? area;
    if (persona.rol !== "ADMIN" && !rolesDeArea(area).includes(persona.rol)) {
      throw badRequest("PERSONA_DE_OTRA_AREA", `${persona.name} no es de ${AREA_TICKET_LABEL[area]}.`);
    }
  }

  // 1. El área.
  if (area !== actual) {
    if (area === "EXPERIENCIA_SOLAR") {
      await prisma.ticket.update({
        where: { id: ticket.id },
        data: { areaDerivada: null, ...(ticket.estado === TicketEstado.DERIVADO ? { estado: TicketEstado.ABIERTO } : {}) },
      });
      await createAuditEntry({
        entityType: AuditEntityType.ticket,
        entityId: ticket.id,
        projectId: ticket.projectId,
        userId: params.actorUserId,
        action: AuditAction.status_changed,
        description: `Ticket devuelto a Experiencia Solar (estaba en ${AREA_TICKET_LABEL[actual]})`,
      });
    } else {
      // Ingeniería u Operaciones: la derivación de siempre (estado DERIVADO, traspaso T9 al área).
      await derivarTicket({ ticketId: ticket.id, areaDerivada: area, actorUserId: params.actorUserId });
    }
  }

  // 2. La persona. Si cambió el área y no se eligió a nadie, quien lo tenía y no
  // es de la nueva área lo suelta.
  let nuevoAsignado: string | null | undefined = params.asignadoAId === undefined ? undefined : params.asignadoAId;
  if (nuevoAsignado === undefined && area !== actual && ticket.asignadoAId) {
    const previo = await prisma.user.findUnique({ where: { id: ticket.asignadoAId }, select: { role: { select: { name: true } } } });
    if (previo && previo.role.name !== "ADMIN" && !rolesDeArea(area).includes(previo.role.name)) nuevoAsignado = null;
  }
  if (nuevoAsignado !== undefined && nuevoAsignado !== ticket.asignadoAId) {
    await prisma.ticket.update({ where: { id: ticket.id }, data: { asignadoAId: nuevoAsignado } });
    const nombres = await resolveUserNames([ticket.asignadoAId, nuevoAsignado]);
    const antes = ticket.asignadoAId ? nombres.get(ticket.asignadoAId) ?? "?" : "nadie (toda el área)";
    const ahora = nuevoAsignado ? nombres.get(nuevoAsignado) ?? "?" : "nadie (toda el área)";
    await createAuditEntry({
      entityType: AuditEntityType.ticket,
      entityId: ticket.id,
      projectId: ticket.projectId,
      userId: params.actorUserId,
      action: AuditAction.updated,
      description: `Asignó el ticket "${ticket.titulo}" de ${antes} a ${ahora}`,
    });
    // A quien se lo asignan le llega el aviso (salvo que se lo haya asignado él mismo).
    if (nuevoAsignado && nuevoAsignado !== params.actorUserId) {
      const project = await prisma.project.findUnique({ where: { id: ticket.projectId }, select: { clientName: true } });
      await createNotification({
        userId: nuevoAsignado,
        projectId: ticket.projectId,
        type: NotificationType.ticket_actualizado,
        title: `Te asignaron un ticket: ${project?.clientName ?? ""}`.trim(),
        message: `"${ticket.titulo}" (prioridad ${ticket.prioridad.toLowerCase()}).`,
        link: "/soporte/tickets",
      }).catch((err) => console.error("[tickets] no se pudo avisar la asignación:", err));
    }
  }

  return loadTicket(params.ticketId);
}
