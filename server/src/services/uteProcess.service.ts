import { Prisma, ProjectStatus, StageStatus, StageType, UteStage, UteStatus } from "@prisma/client";

import { diffInDays, startOfUtcDay } from "../utils/dates.js";
import { serializeDate, serializeDateOnly } from "../utils/serialization.js";
import { UTE_HITO_LABEL } from "./ute-timeline.service.js";

// ─── Tipos ──────────────────────────────────────────────────────────────────

export type UteActionKey =
  | "consultaSentAt"
  | "caseOpenedAt"
  | "consultaApprovedAt"
  | "solicitudSentAt"
  | "proyectoApprovedAt"
  | "docs1SentAt"
  | "docs1ApprovedAt"
  | "ensayosSentAt"
  | "ensayosApprovedAt"
  | "docs2SentAt"
  | "finalizedAt";

export const UTE_ACTION_KEYS: UteActionKey[] = [
  "consultaSentAt",
  "caseOpenedAt",
  "consultaApprovedAt",
  "solicitudSentAt",
  "proyectoApprovedAt",
  "docs1SentAt",
  "docs1ApprovedAt",
  "ensayosSentAt",
  "ensayosApprovedAt",
  "docs2SentAt",
  "finalizedAt",
];

// ─── Cálculo de tiempos ─────────────────────────────────────────────────────
//
// El trámite se mide en tramos: cada uno va de un hito a otro y tiene dueño.
//
//   VOLTIA (4): obra terminada → solicitud enviada; proyecto aprobado → docs 1
//               enviados; docs 1 aprobados → ensayos enviados; ensayos
//               aprobados → docs 2 enviados.
//   UTE (5):    consulta enviada → aprobada (la apertura del caso queda adentro);
//               solicitud enviada → proyecto aprobado; docs 1 enviados →
//               aprobados; ensayos enviados → aprobados; docs 2 enviados →
//               habilitación (no hay hito "docs 2 aprobados").
//
// Lo que va de la consulta aprobada a la obra terminada NO es de nadie: es la
// agenda de la obra, que se mide en su etapa del pipeline. Antes (hasta dic-2026)
// se contaba como tiempo nuestro y Voltia aparecía demorando trámites que en
// realidad esperaban su fecha de obra.
//
// "Obra terminada" es dato del PROYECTO: el cierre de la etapa Ejecución de obra
// (`obraTerminadaDe`). El tramo 1 de Voltia arranca en la más tardía entre esa
// fecha y la consulta aprobada: sin consulta aprobada la solicitud no se puede
// mandar, así que la espera sigue siendo de UTE.

type ProcessDates = Pick<
  Prisma.UteProcessGetPayload<{}>,
  UteActionKey | "createdAt"
>;

export type UteDueno = "VOLTIA" | "UTE";
/** Quién tiene el trámite ahora. OBRA = esperando que se termine la obra. */
export type UteEnManosDe = UteDueno | "OBRA";

export type UteTramoKey =
  | "obraSolicitud" | "proyectoDocs1" | "docs1Ensayos" | "ensayosDocs2"
  | "consulta" | "solicitud" | "docs1" | "ensayos" | "habilitacion";

interface TramoDef {
  key: UteTramoKey;
  dueno: UteDueno;
  label: string;
  hasta: UteActionKey;
}

// En el orden en que ocurren en el trámite.
const TRAMOS: TramoDef[] = [
  { key: "consulta", dueno: "UTE", label: "Consulta (enviada → aprobada)", hasta: "consultaApprovedAt" },
  { key: "obraSolicitud", dueno: "VOLTIA", label: "Obra terminada → solicitud enviada", hasta: "solicitudSentAt" },
  { key: "solicitud", dueno: "UTE", label: "Solicitud (enviada → proyecto aprobado)", hasta: "proyectoApprovedAt" },
  { key: "proyectoDocs1", dueno: "VOLTIA", label: "Proyecto aprobado → documentos 1 enviados", hasta: "docs1SentAt" },
  { key: "docs1", dueno: "UTE", label: "Documentos 1 (enviados → aprobados)", hasta: "docs1ApprovedAt" },
  { key: "docs1Ensayos", dueno: "VOLTIA", label: "Documentos 1 aprobados → ensayos enviados", hasta: "ensayosSentAt" },
  { key: "ensayos", dueno: "UTE", label: "Ensayos (enviados → aprobados)", hasta: "ensayosApprovedAt" },
  { key: "ensayosDocs2", dueno: "VOLTIA", label: "Ensayos aprobados → documentos 2 enviados", hasta: "docs2SentAt" },
  { key: "habilitacion", dueno: "UTE", label: "Documentos 2 enviados → habilitación", hasta: "finalizedAt" },
];

/** Los tramos en orden de presentación: primero los 4 de Voltia, después los 5 de UTE. */
export const UTE_TRAMOS: Array<{ key: UteTramoKey; dueno: UteDueno; label: string }> = [
  ...TRAMOS.filter((t) => t.dueno === "VOLTIA"),
  ...TRAMOS.filter((t) => t.dueno === "UTE"),
].map(({ key, dueno, label }) => ({ key, dueno, label }));

/** El hito que cierra cada tramo (su fecha es la fecha de cierre del tramo). */
export const UTE_TRAMO_CIERRE: Record<UteTramoKey, UteActionKey> = Object.fromEntries(
  TRAMOS.map((t) => [t.key, t.hasta]),
) as Record<UteTramoKey, UteActionKey>;

// Orden de los hitos que cierran tramos, para saber si hay algo cargado después.
const HITOS_EN_ORDEN = TRAMOS.map((t) => t.hasta);

function maxDate(a: Date | null, b: Date | null): Date | null {
  if (!a) return b;
  if (!b) return a;
  return a.getTime() >= b.getTime() ? a : b;
}

function inicioTramo(
  key: UteTramoKey,
  p: Record<UteActionKey, Date | null>,
  obraTerminada: Date | null,
): Date | null {
  switch (key) {
    case "consulta": return p.consultaSentAt;
    // Sin consulta aprobada la solicitud no se puede mandar: la espera es de UTE.
    // Solo si la solicitud ya salió (trámites viejos sin esa fecha) se toma la obra sola.
    case "obraSolicitud":
      if (!obraTerminada) return null;
      if (p.consultaApprovedAt) return maxDate(obraTerminada, p.consultaApprovedAt);
      return p.solicitudSentAt ? obraTerminada : null;
    case "solicitud": return p.solicitudSentAt;
    case "proyectoDocs1": return p.proyectoApprovedAt;
    case "docs1": return p.docs1SentAt;
    case "docs1Ensayos": return p.docs1ApprovedAt;
    case "ensayos": return p.ensayosSentAt;
    case "ensayosDocs2": return p.ensayosApprovedAt;
    case "habilitacion": return p.docs2SentAt;
  }
}

export interface UteTramo {
  key: UteTramoKey;
  dueno: UteDueno;
  label: string;
  /** Días del tramo; null si no empezó o le faltan fechas. */
  dias: number | null;
  /** El tramo está abierto: cuenta hasta hoy. */
  enCurso: boolean;
}

export interface UteTiempos {
  tramos: UteTramo[];
  voltiaDias: number;
  uteDias: number;
  /** Voltia + UTE. No incluye la espera de la obra. */
  totalDias: number;
  enManosDe: UteEnManosDe | null;
}

/**
 * Tiempos del trámite por tramo. Un tramo con inicio y sin fin cuenta hasta hoy
 * solo si es el último movimiento del trámite: si hay hitos cargados después,
 * falta una fecha y el tramo queda sin dato (no se inventa).
 */
export function calcularTiemposUte(
  process: Record<UteActionKey, Date | null>,
  obraTerminada: Date | null,
  now: Date = new Date(),
): UteTiempos {
  const finalizado = process.finalizedAt != null;
  const hayDespues = (hasta: UteActionKey) =>
    HITOS_EN_ORDEN.slice(HITOS_EN_ORDEN.indexOf(hasta) + 1).some((k) => process[k] != null);

  let enManosDe: UteEnManosDe | null = null;
  const porKey = new Map<UteTramoKey, UteTramo>();
  for (const t of TRAMOS) {
    const desde = inicioTramo(t.key, process, obraTerminada);
    const hasta = process[t.hasta];
    let dias: number | null = null;
    let enCurso = false;
    if (desde && hasta) {
      dias = Math.max(0, diffInDays(desde, hasta));
    } else if (desde && !finalizado && !hayDespues(t.hasta)) {
      dias = Math.max(0, diffInDays(desde, now));
      enCurso = true;
      enManosDe = t.dueno;
    }
    porKey.set(t.key, { key: t.key, dueno: t.dueno, label: t.label, dias, enCurso });
  }
  // Consulta aprobada, obra sin terminar y solicitud sin mandar: la agenda.
  if (!finalizado && !enManosDe && process.consultaApprovedAt && !obraTerminada && !process.solicitudSentAt) {
    enManosDe = "OBRA";
  }

  const tramos = UTE_TRAMOS.map((t) => porKey.get(t.key)!);
  const suma = (d: UteDueno) => tramos.filter((t) => t.dueno === d).reduce((s, t) => s + (t.dias ?? 0), 0);
  const voltiaDias = suma("VOLTIA");
  const uteDias = suma("UTE");
  return { tramos, voltiaDias, uteDias, totalDias: voltiaDias + uteDias, enManosDe };
}

/**
 * Cambios de equipo que se marcan en la evolución de los tiempos de Métricas,
 * para ver su efecto. Fecha YYYY-MM-DD (Uruguay).
 */
export const UTE_HITOS_EQUIPO: Array<{ fecha: string; label: string }> = [
  { fecha: "2026-04-24", label: "Luna se hace cargo de la tramitación" },
];

/** Fecha de obra terminada: el cierre de la etapa Ejecución de obra del proyecto. */
export function obraTerminadaDe(
  stages: Array<{ name: StageType; status: StageStatus; actualEndDate: Date | null }>,
): Date | null {
  const obra = stages.find((s) => s.name === StageType.EJECUCION_OBRA);
  return obra && obra.status === StageStatus.COMPLETED ? obra.actualEndDate : null;
}

/** Select de la etapa de obra, para sumar a las consultas de trámites. */
export const OBRA_STAGE_SELECT = {
  where: { name: StageType.EJECUCION_OBRA },
  select: { name: true, status: true, actualEndDate: true },
} as const;

/** Promedio de cada tramo sobre un conjunto de trámites (solo tramos cerrados). */
export function promediosPorTramo(lista: UteTiempos[]): Array<{
  key: UteTramoKey; dueno: UteDueno; label: string;
  avg: number | null; min: number | null; max: number | null; count: number;
}> {
  return UTE_TRAMOS.map((t) => {
    const values = lista
      .map((x) => x.tramos.find((y) => y.key === t.key)!)
      .filter((y) => !y.enCurso && y.dias != null)
      .map((y) => y.dias!);
    return {
      ...t,
      avg: values.length ? Math.round((values.reduce((s, n) => s + n, 0) / values.length) * 10) / 10 : null,
      min: values.length ? Math.min(...values) : null,
      max: values.length ? Math.max(...values) : null,
      count: values.length,
    };
  });
}

export function lastActionAt(process: ProcessDates): Date | null {
  let max: Date | null = null;
  for (const key of UTE_ACTION_KEYS) {
    const v = process[key] as Date | null;
    if (v && (!max || v.getTime() > max.getTime())) max = v;
  }
  return max;
}

// ─── Cierre del trámite ─────────────────────────────────────────────────────

/**
 * Los hitos que faltan para dar un trámite por terminado.
 *
 * Importa porque cerrar el trámite dispara el aviso de "ya podés encender", que
 * tiene plazo en horas y le dice al cliente que prenda su planta. Marcar
 * "Finalizado" en el selector de etapa es una declaración; los hitos con fecha
 * son el hecho. Un cliente que ni siquiera hizo la obra llegó a recibir ese
 * aviso porque alguien movió el selector sin cargar una sola fecha.
 */
export function hitosFaltantes(process: ProcessDates): { clave: UteActionKey; label: string }[] {
  return UTE_ACTION_KEYS.filter((k) => (process[k] as Date | null) == null).map((clave) => ({
    clave,
    label: UTE_HITO_LABEL[clave] ?? clave,
  }));
}

// ─── Derivación de stage ────────────────────────────────────────────────────

// Prioridad top-down: la primera condición que matchea gana. `RELEVAR` es
// manual y no se deriva de fechas; el caller debe respetarlo (ver
// `deriveStage` docstring).
export function deriveStage(process: ProcessDates): UteStage {
  if (process.finalizedAt) return UteStage.FINALIZADO;
  if (process.docs2SentAt) return UteStage.DOCS_2;
  if (process.ensayosApprovedAt) return UteStage.DOCS_2;
  if (process.ensayosSentAt) return UteStage.ENSAYOS;
  if (process.docs1ApprovedAt) return UteStage.ENSAYOS;
  if (process.docs1SentAt) return UteStage.DOCS_1;
  if (process.proyectoApprovedAt) return UteStage.DOCS_1;
  if (process.solicitudSentAt) return UteStage.SOLICITUD;
  if (process.consultaApprovedAt) return UteStage.SOLICITUD;
  if (process.consultaSentAt) return UteStage.CONSULTA;
  return UteStage.CONSULTA;
}

// ─── Serialización ──────────────────────────────────────────────────────────

type UteProcessRow = Prisma.UteProcessGetPayload<{ include: typeof UTE_PROCESS_INCLUDE }>;

export type SerializedUteProcess = {
  id: string;
  projectId: string;
  project: {
    id: string;
    code: string;
    clientName: string;
    locationCity: string;
    clientPhone: string | null;
    clientEmail: string | null;
    uteCodigoPS: string | null;
    uteCodigoAS: string | null;
    status: ProjectStatus;
  };
  /** Suministro (cuenta UTE) de este trámite; 1 = el principal. */
  suministro: number;
  /** Cuántos trámites vivos tiene el proyecto (más de 1 = varios suministros). */
  suministrosTotal: number;
  /** Cuenta UTE del suministro, si está cargada. */
  cuentaUte: string | null;
  /**
   * Códigos PS/AS de un suministro que no es el principal (de sus papeles UTE).
   * Los del principal siguen en `project.uteCodigoPS/AS`.
   */
  codigosSuministro: { ps: string | null; as: string | null } | null;
  currentStage: UteStage;
  currentStatus: UteStatus;
  stageManuallySet: boolean;
  /** El trámite se cerró con hitos sin cargar, con motivo escrito. */
  cierreSinHitos: boolean;
  cierreSinHitosMotivo: string | null;
  caseNumber: string | null;
  notes: string | null;
  dateColors: DateColorsMap;
  consultaSentAt: string | null;
  caseOpenedAt: string | null;
  consultaApprovedAt: string | null;
  solicitudSentAt: string | null;
  proyectoApprovedAt: string | null;
  docs1SentAt: string | null;
  docs1ApprovedAt: string | null;
  ensayosSentAt: string | null;
  ensayosApprovedAt: string | null;
  docs2SentAt: string | null;
  finalizedAt: string | null;
  lastActionAt: string | null;
  /** Días de Voltia + UTE (sin la espera de la obra). */
  totalDays: number;
  ourTimeDays: number;
  uteTimeDays: number;
  tramos: UteTramo[];
  enManosDe: UteEnManosDe | null;
  createdAt: string;
  updatedAt: string;
  createdById: string | null;
};

export function serializeUteProcess(row: UteProcessRow, now: Date = new Date()): SerializedUteProcess {
  const times = calcularTiemposUte(row, obraTerminadaDe(row.project.stages), now);
  const colorsRaw = row.dateColors as unknown;
  const colorsValidated = validateDateColors(colorsRaw);
  const dateColors: DateColorsMap = colorsValidated.ok ? (colorsValidated.value ?? {}) : {};
  return {
    id: row.id,
    projectId: row.projectId,
    project: {
      id: row.project.id,
      code: row.project.code,
      clientName: row.project.clientName,
      locationCity: row.project.locationCity,
      clientPhone: row.project.clientPhone,
      clientEmail: row.project.clientEmail,
      uteCodigoPS: row.project.uteCodigoPS,
      uteCodigoAS: row.project.uteCodigoAS,
      status: row.project.status,
    },
    suministro: row.suministro,
    suministrosTotal: row.project._count.uteProcesses,
    cuentaUte: row.project.uteDocumentConfigs.find((c) => c.suministro === row.suministro)?.cuentaUte || null,
    codigosSuministro:
      row.suministro === 1
        ? null
        : (() => {
            const c = row.project.uteDocumentConfigs.find((x) => x.suministro === row.suministro);
            return { ps: c?.ps || null, as: c?.asUte || null };
          })(),
    currentStage: row.currentStage,
    currentStatus: row.currentStatus,
    stageManuallySet: row.stageManuallySet,
    cierreSinHitos: row.cierreSinHitos,
    cierreSinHitosMotivo: row.cierreSinHitosMotivo,
    caseNumber: row.caseNumber,
    notes: row.notes,
    dateColors,
    consultaSentAt: serializeDateOnly(row.consultaSentAt),
    caseOpenedAt: serializeDateOnly(row.caseOpenedAt),
    consultaApprovedAt: serializeDateOnly(row.consultaApprovedAt),
    solicitudSentAt: serializeDateOnly(row.solicitudSentAt),
    proyectoApprovedAt: serializeDateOnly(row.proyectoApprovedAt),
    docs1SentAt: serializeDateOnly(row.docs1SentAt),
    docs1ApprovedAt: serializeDateOnly(row.docs1ApprovedAt),
    ensayosSentAt: serializeDateOnly(row.ensayosSentAt),
    ensayosApprovedAt: serializeDateOnly(row.ensayosApprovedAt),
    docs2SentAt: serializeDateOnly(row.docs2SentAt),
    finalizedAt: serializeDateOnly(row.finalizedAt),
    lastActionAt: serializeDateOnly(lastActionAt(row)),
    totalDays: times.totalDias,
    ourTimeDays: times.voltiaDias,
    uteTimeDays: times.uteDias,
    tramos: times.tramos,
    enManosDe: times.enManosDe,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    createdById: row.createdById,
  };
}

export const UTE_PROCESS_INCLUDE = {
  project: {
    select: {
      id: true,
      code: true,
      clientName: true,
      locationCity: true,
      clientPhone: true,
      clientEmail: true,
      uteCodigoPS: true,
      uteCodigoAS: true,
      // Un trámite de un proyecto archivado no está en curso.
      status: true,
      // Para rotular el trámite cuando el proyecto tiene varios suministros.
      uteDocumentConfigs: { select: { suministro: true, cuentaUte: true, ps: true, asUte: true } },
      _count: { select: { uteProcesses: { where: { deletedAt: null } } } },
      // Obra terminada: arranque del primer tramo de Voltia.
      stages: OBRA_STAGE_SELECT,
    },
  },
} satisfies Prisma.UteProcessInclude;

// ─── Validaciones de coherencia sent ≤ approved ─────────────────────────────

export const SENT_APPROVED_PAIRS: Array<{ sent: UteActionKey; approved: UteActionKey; label: string }> = [
  { sent: "consultaSentAt", approved: "consultaApprovedAt", label: "consulta" },
  { sent: "solicitudSentAt", approved: "proyectoApprovedAt", label: "solicitud" },
  { sent: "docs1SentAt", approved: "docs1ApprovedAt", label: "docs 1" },
  { sent: "ensayosSentAt", approved: "ensayosApprovedAt", label: "ensayos" },
  { sent: "docs2SentAt", approved: "finalizedAt", label: "docs 2 → finalización" },
];

export function validateCoherence(
  dates: Partial<Record<UteActionKey, Date | null>>,
): { ok: true } | { ok: false; message: string } {
  for (const pair of SENT_APPROVED_PAIRS) {
    const s = dates[pair.sent];
    const a = dates[pair.approved];
    if (s && a && startOfUtcDay(a).getTime() < startOfUtcDay(s).getTime()) {
      return {
        ok: false,
        message: `La fecha de "${pair.label} aprobada" no puede ser anterior a la de "enviada".`,
      };
    }
  }
  return { ok: true };
}

// ─── Paleta global de colores para celdas de fecha ──────────────────────────

export const UTE_COLOR_PALETTE = [
  "#5DCAA5", // verde (default)
  "#EAB308", // amarillo
  "#EF5B5B", // rojo
  "#378ADD", // azul
  "#6B7790", // gris
  "#A78BFA", // violeta
] as const;

export type UteColorHex = (typeof UTE_COLOR_PALETTE)[number];

export const UTE_DEFAULT_COLOR: UteColorHex = "#5DCAA5";

const COLOR_SET = new Set<string>(UTE_COLOR_PALETTE);
const ACTION_KEY_SET = new Set<string>(UTE_ACTION_KEYS);

export type DateColorsMap = Partial<Record<UteActionKey, UteColorHex>>;

export function validateDateColors(
  value: unknown,
): { ok: true; value: DateColorsMap | null } | { ok: false; message: string } {
  if (value === null) return { ok: true, value: null };
  if (typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, message: "dateColors debe ser un objeto plano" };
  }
  const result: DateColorsMap = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (!ACTION_KEY_SET.has(k)) {
      return { ok: false, message: `dateColors: clave "${k}" no es una acción válida` };
    }
    if (typeof v !== "string" || !COLOR_SET.has(v)) {
      return { ok: false, message: `dateColors: color inválido para "${k}" (no está en la paleta)` };
    }
    result[k as UteActionKey] = v as UteColorHex;
  }
  return { ok: true, value: result };
}
