// Aviso automático al cliente cuando su planta se para por algo que puede
// arreglar él: la llave de microgeneración bajada (a las 2 h) o la planta sin
// internet (a las 24 h). Encargo del 24-nov-2026 (caso Carlos Barba: llave
// bajada desde el 16-nov y nadie le avisó).
//
// El vigía decide CUÁNDO corresponde (reglas de abajo) y emite el hecho
// `soporte.llave` o `soporte.sin_comunicacion` al motor de avisos automáticos
// (services/avisos). QUÉ se le dice y POR DÓNDE (mail, WhatsApp) se arma en
// Administración → Avisos automáticos, como cualquier otro aviso. Mientras no
// haya un aviso activo para el disparador, es un ensayo: no le sale nada al
// cliente y el equipo recibe "se le habría avisado a…", para cruzarlo con los
// casos antes de activarlo.
//
// Lo que decide es lógica pura (`decidirAviso`), con sus pruebas; la parte con
// base es `avisarClientesAutomatico()`.

import { NotificationType, SoporteCasoTipo } from "@prisma/client";

import { prisma } from "../../lib/prisma.js";
import { createNotification } from "../notification.service.js";
import { proyectosHabilitados } from "./habilitadas.js";
import { pausasDePlantas } from "./pausas.js";

const HORA_MS = 3_600_000;

export const DISPARADOR_LLAVE = "soporte.llave";
export const DISPARADOR_SIN_COMUNICACION = "soporte.sin_comunicacion";

/** Cuánto tiene que estar abierto el caso antes de avisarle al cliente. */
export const ESPERA_LLAVE_H = 2;
export const ESPERA_SIN_COMUNICACION_H = 24;
/** Horario en que se le escribe al cliente (hora de Uruguay, [desde, hasta)). */
export const HORARIO = { desde: 8, hasta: 20 };
/** Una planta que ya recibió un aviso automático no recibe otro en estos días. */
export const DIAS_SIN_REPETIR = 7;
/**
 * Corte general: si tantas plantas o más se quedan "sin red" a la vez, es UTE
 * cortando una zona, no la llave de cada cliente. Ventana en que se cuentan.
 */
export const CORTE_GENERAL_PLANTAS = 3;
export const CORTE_GENERAL_VENTANA_MIN = 60;

export type CasoParaAviso = {
  id: string;
  projectId: string;
  tipo: SoporteCasoTipo;
  llaveDelCliente: boolean;
  detectadoEn: Date;
};

/** Qué pasa con un caso en esta pasada. */
export type Decision =
  | { accion: "ESPERAR" }
  | { accion: "AVISAR"; disparador: string }
  | { accion: "NO_AVISAR"; motivo: "NO_HABILITADA" | "PAUSADA" | "REPETIDO_7_DIAS" | "CORTE_GENERAL" };

export function disparadorDe(c: Pick<CasoParaAviso, "tipo" | "llaveDelCliente">): string | null {
  if (c.tipo === SoporteCasoTipo.SIN_COMUNICACION) return DISPARADOR_SIN_COMUNICACION;
  if ((c.tipo === SoporteCasoTipo.SIN_GENERACION || c.tipo === SoporteCasoTipo.FALLA_INVERSOR) && c.llaveDelCliente) {
    return DISPARADOR_LLAVE;
  }
  return null;
}

/** La hora en Uruguay (0–23). */
export function horaUruguay(d: Date): number {
  return Number(d.toLocaleString("en-US", { timeZone: "America/Montevideo", hour: "numeric", hourCycle: "h23" }));
}

/**
 * Decide qué hacer con UN caso abierto que todavía no tiene aviso al cliente.
 *  - `llavesRecientes`: cuándo se detectaron los casos de llave de las demás
 *    plantas (abiertos o ya cerrados), para reconocer un corte general.
 *  - `avisadoAutoEn`: el último aviso automático que recibió esa planta.
 */
export function decidirAviso(
  c: CasoParaAviso,
  ctx: {
    ahora: Date;
    habilitada: boolean;
    pausada: boolean;
    avisadoAutoEn: Date | null;
    llavesRecientes: Array<{ projectId: string; detectadoEn: Date }>;
  },
): Decision {
  const disparador = disparadorDe(c);
  if (!disparador) return { accion: "ESPERAR" };

  const espera = (disparador === DISPARADOR_LLAVE ? ESPERA_LLAVE_H : ESPERA_SIN_COMUNICACION_H) * HORA_MS;
  if (ctx.ahora.getTime() - c.detectadoEn.getTime() < espera) return { accion: "ESPERAR" };
  const hora = horaUruguay(ctx.ahora);
  if (hora < HORARIO.desde || hora >= HORARIO.hasta) return { accion: "ESPERAR" };

  if (!ctx.habilitada) return { accion: "NO_AVISAR", motivo: "NO_HABILITADA" };
  if (ctx.pausada) return { accion: "NO_AVISAR", motivo: "PAUSADA" };
  if (ctx.avisadoAutoEn && ctx.ahora.getTime() - ctx.avisadoAutoEn.getTime() < DIAS_SIN_REPETIR * 24 * HORA_MS) {
    return { accion: "NO_AVISAR", motivo: "REPETIDO_7_DIAS" };
  }
  if (disparador === DISPARADOR_LLAVE) {
    const ventana = CORTE_GENERAL_VENTANA_MIN * 60_000;
    const plantas = new Set([c.projectId]);
    for (const l of ctx.llavesRecientes) {
      if (Math.abs(l.detectadoEn.getTime() - c.detectadoEn.getTime()) <= ventana) plantas.add(l.projectId);
    }
    if (plantas.size >= CORTE_GENERAL_PLANTAS) return { accion: "NO_AVISAR", motivo: "CORTE_GENERAL" };
  }
  return { accion: "AVISAR", disparador };
}

const MOTIVO_EQUIPO: Record<string, string> = {
  REPETIDO_7_DIAS: `se repite y el cliente ya fue avisado automáticamente en los últimos ${DIAS_SIN_REPETIR} días`,
  CORTE_GENERAL: `${CORTE_GENERAL_PLANTAS} o más plantas quedaron sin red a la vez: parece un corte de UTE en la zona, no la llave del cliente`,
};

const QUE_PASA: Record<string, string> = {
  [DISPARADOR_LLAVE]: "la llave de microgeneración (no ve la red de UTE)",
  [DISPARADOR_SIN_COMUNICACION]: "lleva 24 h sin mandar datos (el wifi de la casa)",
};

/** Quién recibe las alertas de Soporte: los roles con SOPORTE:VIEW. */
async function equipoSoporte(): Promise<string[]> {
  const perms = await prisma.permission.findMany({ where: { module: "SOPORTE", action: "VIEW" }, select: { roleId: true } });
  const users = await prisma.user.findMany({
    where: { deletedAt: null, roleId: { in: perms.map((p) => p.roleId) } },
    select: { id: true },
  });
  return users.map((u) => u.id);
}

async function avisarEquipo(projectId: string, titulo: string, mensaje: string) {
  for (const userId of await equipoSoporte()) {
    await createNotification({
      userId,
      projectId,
      type: NotificationType.soporte_alerta,
      title: titulo,
      message: mensaje,
      link: "/soporte",
    }).catch((e) => console.error("[soporte] no se pudo avisar al equipo:", e));
  }
}

/**
 * Después de cada pasada del vigía: revisa los casos abiertos sin aviso al
 * cliente y, a los que les corresponde, les emite el hecho. Cada caso se
 * decide una sola vez (`avisoAutomaticoEn`): avisado, en ensayo o descartado
 * con su motivo, que la Mesa muestra.
 */
export async function avisarClientesAutomatico(ahora = new Date()): Promise<{ emitidos: number; ensayo: number; descartados: number }> {
  const r = { emitidos: 0, ensayo: 0, descartados: 0 };
  const casos = await prisma.soporteCaso.findMany({
    where: {
      estado: "ABIERTO",
      clienteAvisadoEn: null,
      avisoAutomaticoEn: null,
      OR: [
        { tipo: SoporteCasoTipo.SIN_COMUNICACION },
        { tipo: { in: [SoporteCasoTipo.SIN_GENERACION, SoporteCasoTipo.FALLA_INVERSOR] }, llaveDelCliente: true },
      ],
    },
    select: {
      id: true,
      projectId: true,
      tipo: true,
      llaveDelCliente: true,
      detectadoEn: true,
      project: { select: { clientName: true, growattPlant: { select: { monitoreoSilenciadoHasta: true } }, huaweiPlant: { select: { monitoreoSilenciadoHasta: true } } } },
    },
  });
  if (!casos.length) return r;

  const ids = [...new Set(casos.map((c) => c.projectId))];
  const habilitadas = await proyectosHabilitados(ids, ahora);
  const silenciadas = new Map(
    casos.map((c) => [c.projectId, c.project.growattPlant?.monitoreoSilenciadoHasta ?? c.project.huaweiPlant?.monitoreoSilenciadoHasta ?? null]),
  );
  const pausas = await pausasDePlantas(ids, ahora.toLocaleDateString("en-CA", { timeZone: "America/Montevideo" }), silenciadas);

  const desde7 = new Date(ahora.getTime() - DIAS_SIN_REPETIR * 24 * HORA_MS);
  const avisosAuto = await prisma.soporteCaso.findMany({
    where: { projectId: { in: ids }, clienteAvisadoEn: { gte: desde7 }, clienteAvisadoPorId: null },
    select: { projectId: true, clienteAvisadoEn: true },
  });
  const ultimoAviso = new Map<string, Date>();
  for (const a of avisosAuto) {
    const previo = ultimoAviso.get(a.projectId);
    if (a.clienteAvisadoEn && (!previo || a.clienteAvisadoEn > previo)) ultimoAviso.set(a.projectId, a.clienteAvisadoEn);
  }
  const llaves = await prisma.soporteCaso.findMany({
    where: { llaveDelCliente: true, detectadoEn: { gte: new Date(ahora.getTime() - 2 * 24 * HORA_MS) } },
    select: { projectId: true, detectadoEn: true },
  });

  const activos = new Set(
    (
      await prisma.avisoAutomatico.findMany({
        where: { disparador: { in: [DISPARADOR_LLAVE, DISPARADOR_SIN_COMUNICACION] }, estado: "ACTIVO", deletedAt: null },
        select: { disparador: true },
      })
    ).map((a) => a.disparador),
  );
  const { emitirHecho } = await import("../avisos/emitir.js");

  for (const c of casos) {
    const d = decidirAviso(c, {
      ahora,
      habilitada: habilitadas.has(c.projectId),
      pausada: pausas.has(c.projectId),
      avisadoAutoEn: ultimoAviso.get(c.projectId) ?? null,
      llavesRecientes: llaves.filter((l) => l.projectId !== c.projectId),
    });
    if (d.accion === "ESPERAR") continue;

    const cliente = c.project.clientName;
    if (d.accion === "NO_AVISAR") {
      await prisma.soporteCaso.update({ where: { id: c.id }, data: { avisoAutomaticoEn: ahora, avisoAutomaticoResultado: d.motivo } });
      r.descartados++;
      const motivo = MOTIVO_EQUIPO[d.motivo];
      // Habilitada y pausada no son noticia: la planta no se vigila o está en obra.
      if (motivo) await avisarEquipo(c.projectId, `${cliente}: no se le avisó solo al cliente`, `No se le mandó el aviso automático porque ${motivo}. Si hace falta, avisale a mano desde la Mesa.`);
      continue;
    }

    if (!activos.has(d.disparador)) {
      await prisma.soporteCaso.update({ where: { id: c.id }, data: { avisoAutomaticoEn: ahora, avisoAutomaticoResultado: "ENSAYO" } });
      r.ensayo++;
      await avisarEquipo(
        c.projectId,
        `Ensayo: a ${cliente} se le habría avisado`,
        `El aviso automático al cliente todavía no está activo. Con él activo, a ${cliente} le habría salido ahora el aviso por ${QUE_PASA[d.disparador]}.`,
      );
      continue;
    }

    await prisma.soporteCaso.update({ where: { id: c.id }, data: { avisoAutomaticoEn: ahora, avisoAutomaticoResultado: "EMITIDO" } });
    emitirHecho({ disparador: d.disparador, projectId: c.projectId, ref: c.id, ocurrioEn: ahora });
    r.emitidos++;
  }
  return r;
}

/** El id del caso, que va como `ref` del hecho: "soporte.llave|<proyecto>|<caso>". */
export function casoDeClave(claveHecho: string): string | null {
  const [disparador, , ref] = claveHecho.split("|");
  return disparador?.startsWith("soporte.") && ref ? ref : null;
}

/** Antes de mandar: si la planta volvió o alguien ya le avisó a mano, no sale. */
export async function motivoParaNoMandar(claveHecho: string): Promise<string | null> {
  const id = casoDeClave(claveHecho);
  if (!id) return null;
  const caso = await prisma.soporteCaso.findUnique({ where: { id }, select: { estado: true, clienteAvisadoEn: true } });
  if (!caso) return "El caso de Soporte ya no existe.";
  if (caso.estado !== "ABIERTO") return "La planta volvió (el caso de Soporte se cerró) antes de que saliera.";
  if (caso.clienteAvisadoEn) return "Alguien del equipo ya le avisó al cliente desde la Mesa.";
  return null;
}

/**
 * Salió el aviso: queda marcado en el caso (sin persona: automático), en la
 * campanita del portal del cliente y en las notificaciones del equipo. La
 * bitácora y la auditoría las deja el motor.
 */
export async function alSalirElAviso(claveHecho: string, texto: string, canal: "WHATSAPP" | "EMAIL") {
  const id = casoDeClave(claveHecho);
  if (!id) return;
  const caso = await prisma.soporteCaso.update({
    where: { id },
    data: { clienteAvisadoEn: new Date(), clienteAvisadoPorId: null, mensajeCliente: texto },
    select: { projectId: true, project: { select: { clientName: true, clients: { select: { userId: true } } } } },
  });
  for (const c of caso.project.clients) {
    await createNotification({
      userId: c.userId,
      projectId: caso.projectId,
      type: NotificationType.soporte_aviso_cliente,
      title: "Aviso sobre tu planta",
      message: texto,
      link: "/portal",
    }).catch((e) => console.error("[soporte] aviso en el portal:", e));
  }
  await avisarEquipo(
    caso.projectId,
    `Se le avisó a ${caso.project.clientName}`,
    `Se le avisó automáticamente por ${canal === "WHATSAPP" ? "WhatsApp" : "mail"}: ${texto}`,
  );
}
