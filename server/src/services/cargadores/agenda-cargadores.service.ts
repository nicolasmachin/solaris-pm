// Agenda pública de cargadores de autos eléctricos.
//
// El cliente entra a /carga (sin login), sube un video obligatorio del
// recorrido (dónde va el cargador y de dónde sale la conexión) y elige día y
// franja si vive en la zona metropolitana, o deja sus datos para que se le
// confirme disponibilidad si vive fuera. Cada pedido crea:
//   - una ReservaCargador (el registro de lo que pidió),
//   - un lead en Ventas con el video (para que nadie tenga que pasarlo a mano),
//   - un mail al cliente ("recibimos tu solicitud") y un aviso interno.
//
// La reserva con día entra PENDIENTE y ya ocupa el lugar. Operaciones mira el
// video y la aprueba —pasa a CONFIRMADA, aparece en el Calendario de obras como
// evento "Cargador eléctrico", se anota en el calendario de Google, el cliente
// recibe la confirmación y al equipo le llega quién la aprobó— o la rechaza, que libera el lugar y le avisa.
//
// Lo que se ofrece sale de la configuración (franjas con sus días, horario y
// cupo), de las propias reservas y, si está conectado, del calendario de Google
// (google-calendar.service.ts): lo que el equipo agenda a mano ahí bloquea días
// o franjas. El Calendario de obras no se lee para calcular lugares libres.

import {
  AuditAction,
  AuditEntityType,
  EstadoReservaCargador,
  LineaNegocio,
  OrigenLead,
  SettingKey,
  SettingLevel,
  TipoEventoAgenda,
  TipoVideo,
} from "@prisma/client";
import { randomUUID } from "node:crypto";
import { promises as fsPromises } from "node:fs";
import path from "node:path";
import { z } from "zod";

import { env } from "../../config/env.js";
import { prisma } from "../../lib/prisma.js";
import { badRequest, conflict, notFound } from "../../utils/errors.js";
import { addDays, parseDateOnly, toDateOnlyString } from "../../utils/dates.js";
import { hoyUruguay } from "../../utils/uruguay.js";
import { crearAgendaEvento, eliminarAgendaEvento } from "../agenda/agenda.service.js";
import { createAuditEntry } from "../audit.service.js";
import { sendEmail } from "../email.service.js";
import { videoOwnerDir } from "../file-storage.service.js";
import { enqueueProjectVideo } from "../project-video.service.js";
import { crearLead } from "../sales/leads.service.js";
import {
  borrarEvento,
  crearEventoReserva,
  horasDeFranja,
  limitesFranja,
  seSuperpone,
  tramosOcupados,
} from "./google-calendar.service.js";

// ── Configuración ──────────────────────────────────────────────────────────

const franjaConfigSchema = z.object({
  /** Clave estable: las reservas la guardan. Se genera al crear la franja. */
  id: z.string().trim().min(1).max(40),
  /** Días de la semana en que se ofrece (0 = domingo … 6 = sábado). */
  dias: z.array(z.number().int().min(0).max(6)).max(7),
  /** Texto del horario, p. ej. "9 a 13 h": es lo que ve el cliente y se lee para cruzarlo con Google.
   *  (Hasta el 8-dic las franjas tenían además un nombre; las guardadas así lo traen y zod lo descarta.) */
  horario: z.string().trim().min(1).max(40),
  /** Instalaciones que entran en la franja cada día. 0 = no se ofrece. */
  cupo: z.number().int().min(0).max(10),
});

export type FranjaConfig = z.infer<typeof franjaConfigSchema>;

export const configSchema = z.object({
  /** Apagada, la página pública dice que por ahora no se toman reservas. */
  activa: z.boolean(),
  /** Cada franja con sus días: permite p. ej. fin de semana de mañana y de lunes a viernes de 17 h. */
  franjas: z
    .array(franjaConfigSchema)
    .max(20)
    .refine((fs) => new Set(fs.map((f) => f.id)).size === fs.length, "Hay dos franjas con la misma clave."),
  /** Días mínimos entre hoy y el primer día que se puede reservar. */
  anticipacionDias: z.number().int().min(0).max(60),
  /** Hasta cuántos días para adelante se ofrecen. */
  horizonteDias: z.number().int().min(7).max(180),
  /** Fechas puntuales que no se ofrecen ("2026-12-26"), p. ej. un fin de semana sin cuadrilla. */
  diasBloqueados: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).max(200),
  /** Departamentos que están enteros en la zona (Montevideo). */
  departamentosEnZona: z.array(z.string().trim().min(1)).max(19),
  /** Localidades sueltas de otros departamentos que también son zona. */
  localidadesEnZona: z
    .array(z.object({ departamento: z.string().trim().min(1), localidad: z.string().trim().min(1) }))
    .max(200),
  /** Mails internos que reciben el aviso de cada reserva. */
  avisarA: z.array(z.string().trim().email()).max(10),
});

export type ConfigCargadores = z.infer<typeof configSchema>;

export const CONFIG_DEFAULT: ConfigCargadores = {
  activa: true,
  franjas: [
    { id: "manana", dias: [6, 0], horario: "9 a 13 h", cupo: 1 },
    { id: "tarde", dias: [6, 0], horario: "14 a 18 h", cupo: 1 },
  ],
  anticipacionDias: 3,
  horizonteDias: 45,
  diasBloqueados: [],
  departamentosEnZona: ["Montevideo"],
  localidadesEnZona: [
    ...[
      "Ciudad de la Costa",
      "Paso Carrasco",
      "Barros Blancos",
      "Pando",
      "Las Piedras",
      "La Paz",
      "Progreso",
      "Colón",
      "Joaquín Suárez",
      "Toledo",
      "Salinas",
      "Atlántida",
    ].map((localidad) => ({ departamento: "Canelones", localidad })),
    { departamento: "San José", localidad: "Ciudad del Plata" },
  ],
  avisarA: [],
};

export const DEPARTAMENTOS_UY = [
  "Artigas", "Canelones", "Cerro Largo", "Colonia", "Durazno", "Flores", "Florida",
  "Lavalleja", "Maldonado", "Montevideo", "Paysandú", "Río Negro", "Rivera", "Rocha",
  "Salto", "San José", "Soriano", "Tacuarembó", "Treinta y Tres",
];

const DIA_SEMANA = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
  "setiembre", "octubre", "noviembre", "diciembre"];

export async function leerConfig(): Promise<ConfigCargadores> {
  const row = await prisma.setting.findFirst({
    where: { key: SettingKey.AGENDA_CARGADORES, level: SettingLevel.SYSTEM },
    select: { value: true },
  });
  if (!row) return CONFIG_DEFAULT;
  try {
    // Mezcla con los defaults: una config guardada antes de sumar un campo sigue valiendo.
    const parsed = configSchema.safeParse({ ...CONFIG_DEFAULT, ...convertirFormatoViejo(JSON.parse(row.value)) });
    return parsed.success ? parsed.data : CONFIG_DEFAULT;
  } catch {
    return CONFIG_DEFAULT;
  }
}

/**
 * Hasta dic-2026 había dos franjas fijas (mañana y tarde) con los mismos días
 * para las dos: `{ dias: [...], franjas: { MANANA: {...}, TARDE: {...} } }`.
 * Se pasan al formato de lista, cada una con esos días. Las claves "manana" y
 * "tarde" son las que la migración les puso a las reservas viejas.
 */
function convertirFormatoViejo(raw: Record<string, unknown>): Record<string, unknown> {
  const franjas = raw.franjas as Record<string, { horario?: string; cupo?: number }> | undefined;
  if (!franjas || Array.isArray(franjas)) return raw;
  const dias = Array.isArray(raw.dias) ? raw.dias : [6, 0];
  const { dias: _dias, ...resto } = raw;
  return {
    ...resto,
    franjas: [
      ["MANANA", "manana"],
      ["TARDE", "tarde"],
    ]
      .filter(([k]) => franjas[k])
      .map(([k, id]) => ({ id, dias, horario: franjas[k].horario, cupo: franjas[k].cupo })),
  };
}

export async function guardarConfig(config: ConfigCargadores, userId: string): Promise<ConfigCargadores> {
  const limpia: ConfigCargadores = {
    ...config,
    franjas: config.franjas.map((f) => ({ ...f, dias: [...new Set(f.dias)].sort() })),
  };
  const value = JSON.stringify(limpia);
  const existing = await prisma.setting.findFirst({
    where: { key: SettingKey.AGENDA_CARGADORES, level: SettingLevel.SYSTEM },
    select: { id: true },
  });
  if (existing) {
    await prisma.setting.update({ where: { id: existing.id }, data: { value, updatedById: userId } });
  } else {
    await prisma.setting.create({
      data: { key: SettingKey.AGENDA_CARGADORES, level: SettingLevel.SYSTEM, value, updatedById: userId },
    });
  }
  return limpia;
}

/** Lo que necesita la página pública: sin mails internos ni días bloqueados. */
export function configPublica(c: ConfigCargadores) {
  return {
    activa: c.activa,
    departamentos: DEPARTAMENTOS_UY,
    departamentosEnZona: c.departamentosEnZona,
    localidadesEnZona: c.localidadesEnZona,
    maxVideoMb: env.maxVideoSizeMb,
  };
}

export function estaEnZona(c: ConfigCargadores, departamento: string, localidad: string): boolean {
  const norm = (s: string) =>
    s.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
  if (c.departamentosEnZona.some((d) => norm(d) === norm(departamento))) return true;
  return c.localidadesEnZona.some(
    (l) => norm(l.departamento) === norm(departamento) && norm(l.localidad) === norm(localidad),
  );
}

// ── Disponibilidad ─────────────────────────────────────────────────────────

export interface DiaDisponible {
  fecha: string;
  franjas: Array<{ id: string; horario: string; libres: number }>;
}

/** Estados que ocupan lugar: la pendiente también, para que no se reserve dos veces mientras se revisa. */
const OCUPAN_LUGAR = [EstadoReservaCargador.PENDIENTE, EstadoReservaCargador.CONFIRMADA];

/**
 * Días y franjas libres entre hoy + anticipación y hoy + horizonte.
 * Cada franja se ofrece solo en sus días de la semana. Las reservas pendientes
 * y confirmadas descuentan cupo de su franja; los días que no se quieren dar se
 * sacan con `diasBloqueados` o con un evento en el calendario de Google. Un
 * evento de Google que pisa una franja la saca entera, aunque le quede cupo: es
 * la forma de decir "ese sábado de mañana no hay cuadrilla".
 *
 * `fresco` saltea el cache de Google (al confirmar una reserva).
 */
export async function calcularDisponibilidad(
  c: ConfigCargadores,
  opts?: { fresco?: boolean },
): Promise<DiaDisponible[]> {
  if (!c.activa) return [];
  const franjasActivas = c.franjas.filter((f) => f.cupo > 0 && f.dias.length > 0);
  if (franjasActivas.length === 0) return [];

  const hoy = parseDateOnly(hoyUruguay().iso);
  const desde = addDays(hoy, c.anticipacionDias);
  const hasta = addDays(hoy, c.horizonteDias);

  const candidatos: Date[] = [];
  for (let d = desde; d <= hasta; d = addDays(d, 1)) {
    if (franjasActivas.some((f) => f.dias.includes(d.getUTCDay()))) candidatos.push(d);
  }
  if (candidatos.length === 0) return [];

  const bloqueados = new Set(c.diasBloqueados);
  const ocupadoGoogle =
    (await tramosOcupados(toDateOnlyString(candidatos[0])!, toDateOnlyString(candidatos[candidatos.length - 1])!, opts)) ?? [];

  const reservas = await prisma.reservaCargador.groupBy({
    by: ["fecha", "franjaId"],
    where: { estado: { in: OCUPAN_LUGAR }, fecha: { gte: desde, lte: hasta } },
    _count: { _all: true },
  });
  const usados = new Map<string, number>();
  for (const r of reservas) {
    if (r.fecha && r.franjaId) usados.set(`${toDateOnlyString(r.fecha)}|${r.franjaId}`, r._count._all);
  }

  const out: DiaDisponible[] = [];
  for (const d of candidatos) {
    const iso = toDateOnlyString(d)!;
    if (bloqueados.has(iso)) continue;
    const franjas = franjasActivas
      .filter((f) => f.dias.includes(d.getUTCDay()))
      .map((f) => ({ id: f.id, horario: f.horario, libres: f.cupo - (usados.get(`${iso}|${f.id}`) ?? 0) }))
      .filter((f) => f.libres > 0)
      .filter((f) => !seSuperpone(limitesFranja(iso, f.horario), ocupadoGoogle))
      .sort((a, b) => (horasDeFranja(a.horario)?.inicio ?? "").localeCompare(horasDeFranja(b.horario)?.inicio ?? ""));
    if (franjas.length > 0) out.push({ fecha: iso, franjas });
  }
  return out;
}

// ── Reserva ────────────────────────────────────────────────────────────────

export const reservaInputSchema = z.object({
  nombre: z.string().trim().min(2).max(120),
  celular: z.string().trim().min(6).max(30),
  email: z.string().trim().email().max(160),
  direccion: z.string().trim().min(3).max(200),
  departamento: z.string().trim().min(2).max(60),
  localidad: z.string().trim().min(2).max(80),
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullish(),
  franjaId: z.string().trim().min(1).max(40).nullish(),
  tieneCargador: z.boolean(),
  modeloCargador: z.string().trim().max(120).nullish(),
  modeloAuto: z.string().trim().max(120).nullish(),
  notas: z.string().trim().max(1000).nullish(),
  origen: z.nativeEnum(OrigenLead).nullish(),
});

export type ReservaInput = z.infer<typeof reservaInputSchema>;

/** Video ya guardado en disco (en la carpeta temporal de la agenda), todavía sin dueño. */
export interface VideoSubido {
  filename: string;
  mimeType: string;
  sizeBytes: number;
  absolutePath: string;
}

/** Carpeta donde la página pública deja el video mientras se crea la reserva. */
export const VIDEO_TMP_DIR = "cargadores";

export async function crearReserva(input: ReservaInput, video: VideoSubido, ip: string | null) {
  const c = await leerConfig();
  if (!c.activa) {
    throw badRequest("AGENDA_CERRADA", "Por ahora no estamos tomando reservas desde la web. Escribinos y te ayudamos.");
  }
  if (!DEPARTAMENTOS_UY.includes(input.departamento)) {
    throw badRequest("DEPARTAMENTO_INVALIDO", "Elegí un departamento de la lista.");
  }

  const enZona = estaEnZona(c, input.departamento, input.localidad);

  // En la zona se pide día y franja. Sin día elegido (fuera de la zona, o
  // porque no quedaban lugares libres) el pedido entra como "a confirmar".
  const franjaCfg = enZona && input.fecha && input.franjaId ? c.franjas.find((f) => f.id === input.franjaId) : undefined;
  if (enZona && input.fecha && input.franjaId && !franjaCfg) {
    throw conflict("FRANJA_OCUPADA", "Ese horario ya no se ofrece. Elegí otro, por favor.");
  }
  const fecha: Date | null = franjaCfg ? parseDateOnly(input.fecha!) : null;

  const datos = {
    nombre: input.nombre,
    celular: input.celular,
    email: input.email.toLowerCase(),
    direccion: input.direccion,
    departamento: input.departamento,
    localidad: input.localidad,
    enZona,
    tieneCargador: input.tieneCargador,
    modeloCargador: input.modeloCargador?.trim() || null,
    modeloAuto: input.modeloAuto?.trim() || null,
    notas: input.notas?.trim() || null,
    ip,
  };

  // El lock por día evita que dos personas reserven a la vez el último lugar.
  // La disponibilidad se vuelve a calcular adentro: lo que vio el cliente al
  // abrir la página puede haber cambiado.
  const reserva = franjaCfg
    ? await prisma.$transaction(async (tx) => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`cargador:${input.fecha}`}))`;
        const libres = await calcularDisponibilidad(c, { fresco: true });
        const dia = libres.find((d) => d.fecha === input.fecha);
        if (!dia || !dia.franjas.some((f) => f.id === franjaCfg.id)) {
          throw conflict("FRANJA_OCUPADA", "Ese horario se acaba de ocupar. Elegí otro, por favor.");
        }
        return tx.reservaCargador.create({
          data: {
            ...datos,
            estado: EstadoReservaCargador.PENDIENTE,
            fecha,
            franjaId: franjaCfg.id,
            horario: franjaCfg.horario,
          },
        });
        // Más que los 5 s por defecto: adentro se consulta Google Calendar.
      }, { timeout: 20_000 })
    : await prisma.reservaCargador.create({ data: { ...datos, estado: EstadoReservaCargador.A_CONFIRMAR } });

  // Lo que sigue ya no puede deshacer la reserva: si algo falla se registra y
  // la reserva queda igual (el equipo la ve en la lista de reservas).
  const sistema = await usuarioSistema();
  let leadId: string | null = null;

  if (sistema) {
    try {
      const lead = await crearLead({
        data: {
          clientName: datos.nombre,
          clientPhone: datos.celular,
          clientEmail: datos.email,
          address: `${datos.direccion}, ${datos.localidad}, ${datos.departamento}`,
          notes: notasLead(reserva),
          origen: input.origen ?? OrigenLead.OTRO,
          origenDetalle: input.origen && input.origen !== OrigenLead.OTRO ? null : "Agenda web de cargadores",
          lineaNegocio: LineaNegocio.MOVILIDAD_ELECTRICA,
        },
        actor: sistema,
        metadata: { fuente: "agenda_cargadores", reservaId: reserva.id },
      });
      leadId = lead.id;
    } catch (err) {
      console.error("[cargadores] no se pudo crear el lead:", err);
    }
  } else {
    console.error("[cargadores] no hay usuario de sistema: la reserva queda sin lead.");
  }

  const videoId = leadId && sistema ? await adjuntarVideo(video, leadId, sistema.id, reserva.id) : null;
  if (!videoId) {
    console.error(`[cargadores] el video de la reserva ${reserva.id} quedó sin lead en ${video.absolutePath}`);
  }

  const final = await prisma.reservaCargador.update({
    where: { id: reserva.id },
    data: { leadId, videoId },
  });

  void enviarMails(final, c).catch((err) => console.error("[cargadores] fallo al mandar mails:", err));
  return final;
}

/**
 * Pasa el video a la carpeta del lead y lo encola para comprimir, como
 * cualquier video de la visita de ventas: queda en la ficha del lead y, al
 * convertirlo, en el proyecto.
 */
async function adjuntarVideo(video: VideoSubido, leadId: string, userId: string, reservaId: string): Promise<string | null> {
  try {
    const destinoDir = path.resolve(process.cwd(), "..", env.storagePath, videoOwnerDir({ leadId }), "videos", ".tmp");
    await fsPromises.mkdir(destinoDir, { recursive: true });
    const destino = path.join(destinoDir, `${randomUUID()}${path.extname(video.absolutePath)}`);
    await fsPromises.rename(video.absolutePath, destino);

    const v = await prisma.projectVideo.create({
      data: {
        leadId,
        tipoVideo: TipoVideo.VISITA,
        descripcion: "Recorrido del cargador (agenda web)",
        originalFilename: video.filename,
        originalSizeBytes: video.sizeBytes,
        originalMimeType: video.mimeType,
        uploadedById: userId,
      },
      select: { id: true },
    });
    enqueueProjectVideo(v.id, destino);
    return v.id;
  } catch (err) {
    console.error(`[cargadores] no se pudo guardar el video de la reserva ${reservaId}:`, err);
    return null;
  }
}

type Reserva = Awaited<ReturnType<typeof prisma.reservaCargador.create>>;

async function anotarEnGoogle(r: Reserva): Promise<void> {
  if (!r.fecha || !r.horario) return;
  const lead = r.leadId
    ? await prisma.salesLead.findUnique({ where: { id: r.leadId }, select: { code: true } })
    : null;
  const eventId = await crearEventoReserva({
    reservaId: r.id,
    fechaIso: toDateOnlyString(r.fecha)!,
    horario: r.horario,
    titulo: `Cargador: ${r.nombre} · ${r.localidad}`,
    lugar: `${r.direccion}, ${r.localidad}, ${r.departamento}`,
    descripcion: [
      ...detalleReserva(r, lead?.code ?? null),
      "",
      "Reserva aprobada desde Voltia PM. Para cancelarla, cancelar la reserva en Voltia PM (Admin → Agenda de cargadores): borrar este evento a mano no libera el lugar.",
    ].join("\n"),
  });
  if (eventId) {
    await prisma.reservaCargador.update({ where: { id: r.id }, data: { googleEventId: eventId } });
  }
}

function detalleReserva(r: Reserva, leadCode: string | null): string[] {
  return [
    r.horario ? `Horario: ${r.horario}` : null,
    `Dirección: ${r.direccion}, ${r.localidad}, ${r.departamento}`,
    `Celular: ${r.celular}`,
    `Mail: ${r.email}`,
    cargadorTexto(r),
    r.modeloAuto ? `Auto: ${r.modeloAuto}` : null,
    r.notas ? `Comentario: ${r.notas}` : null,
    leadCode ? `Lead en Voltia PM: ${leadCode}` : null,
  ].filter((x): x is string => x !== null);
}

let sistemaCache: { id: string; name: string } | null | undefined;
/** Primer ADMIN: firma lo que hace la página pública, igual que los avisos automáticos. */
async function usuarioSistema(): Promise<{ id: string; name: string } | null> {
  if (sistemaCache !== undefined) return sistemaCache;
  const u = await prisma.user.findFirst({
    where: { deletedAt: null, role: { name: "ADMIN" } },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true },
  });
  sistemaCache = u ?? null;
  return sistemaCache;
}

export function describirDia(fecha: Date): string {
  return `${DIA_SEMANA[fecha.getUTCDay()]} ${fecha.getUTCDate()} de ${MESES[fecha.getUTCMonth()]}`;
}

function cuandoTexto(r: Reserva): string {
  if (!r.fecha) return r.enZona ? "a confirmar (no quedaban lugares libres)" : "a confirmar (fuera de la zona metropolitana)";
  return `${describirDia(r.fecha)}${r.horario ? `, de ${r.horario}` : ""}`;
}

function cargadorTexto(r: Reserva): string {
  return r.tieneCargador
    ? `Ya tiene el cargador${r.modeloCargador ? ` (${r.modeloCargador})` : ""}`
    : "No tiene cargador: hay que cotizarlo";
}

function notasLead(r: Reserva): string {
  return [
    "Instalación de cargador de auto eléctrico — pedido desde la agenda web, con video del recorrido.",
    r.fecha
      ? `Pidió: ${cuandoTexto(r)}. Falta que Operaciones lo apruebe (Admin → Agenda de cargadores).`
      : r.enZona
        ? "No quedaban lugares libres en la agenda: hay que confirmarle la fecha."
        : "Fuera de la zona metropolitana: hay que confirmarle disponibilidad.",
    cargadorTexto(r) + ".",
    r.modeloAuto ? `Auto: ${r.modeloAuto}.` : null,
    r.notas ? `Comentario del cliente: ${r.notas}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

// ── Mails ──────────────────────────────────────────────────────────────────

const AZUL = "#1a3fd4";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function plantilla(cuerpo: string): string {
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f3f6fa;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f6fa;padding:24px 0;">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;">
        <tr><td style="background:${AZUL};padding:20px 28px;">
          <span style="color:#ffffff;font-size:18px;font-weight:700;letter-spacing:0.5px;">VOLTIA</span>
        </td></tr>
        <tr><td style="padding:28px;color:#1f2937;font-size:14px;line-height:1.6;">${cuerpo}</td></tr>
        <tr><td style="padding:16px 28px;border-top:1px solid #e5e7eb;color:#9ca3af;font-size:11px;">
          Voltia · Energía solar y movilidad eléctrica · voltia.com.uy
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

function cajaCuando(r: Reserva): string {
  return `<p style="margin:0 0 14px;padding:12px 16px;background:#f3f6fa;border-radius:8px;">
            <strong>${esc(mayuscula(cuandoTexto(r)))}</strong><br>${esc(`${r.direccion}, ${r.localidad}`)}
          </p>`;
}

function mayuscula(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const FIRMA = `<p style="margin:18px 0 0;">Saludos,<br>Equipo de Voltia</p>`;

/** Mail al cliente según el momento: solicitud recibida, confirmada o rechazada. */
export function mailCliente(r: Reserva): { subject: string; html: string } {
  const nombre = esc(r.nombre.split(" ")[0] ?? r.nombre);
  if (r.estado === EstadoReservaCargador.CONFIRMADA) {
    return {
      subject: "Confirmamos la instalación de tu cargador",
      html: plantilla(`
          <p style="margin:0 0 14px;">Hola ${nombre},</p>
          <p style="margin:0 0 14px;">Revisamos el video que nos mandaste y <strong>confirmamos la instalación</strong> del cargador de tu auto eléctrico:</p>
          ${cajaCuando(r)}
          <p style="margin:0 0 14px;">Ese día nuestro equipo va a ir en el horario indicado. Si necesitás cambiar algo, respondé este correo.</p>
          ${FIRMA}`),
    };
  }
  if (r.estado === EstadoReservaCargador.RECHAZADA) {
    return {
      subject: "Sobre tu solicitud de instalación de cargador",
      html: plantilla(`
          <p style="margin:0 0 14px;">Hola ${nombre},</p>
          <p style="margin:0 0 14px;">Revisamos tu solicitud para instalar el cargador${r.fecha ? ` el ${esc(cuandoTexto(r))}` : ""} y por ahora <strong>no la podemos confirmar</strong>.</p>
          ${r.motivoRechazo ? `<p style="margin:0 0 14px;padding:12px 16px;background:#f3f6fa;border-radius:8px;">${esc(r.motivoRechazo)}</p>` : ""}
          <p style="margin:0 0 14px;">Si querés que busquemos otra forma de hacerlo, respondé este correo y lo vemos juntos.</p>
          ${FIRMA}`),
    };
  }
  if (r.estado === EstadoReservaCargador.PENDIENTE) {
    return {
      subject: "Recibimos tu solicitud de instalación de cargador",
      html: plantilla(`
          <p style="margin:0 0 14px;">Hola ${nombre},</p>
          <p style="margin:0 0 14px;">Recibimos tu solicitud para instalar el cargador de tu auto eléctrico. Pediste:</p>
          ${cajaCuando(r)}
          <p style="margin:0 0 14px;">Te guardamos ese lugar mientras nuestro equipo revisa el video que subiste. <strong>Todavía no está confirmada</strong>: en cuanto la aprobemos te llega otro correo con la confirmación.</p>
          <p style="margin:0 0 4px;color:#4b5563;">Cualquier consulta, respondé este correo.</p>
          ${FIRMA}`),
    };
  }
  return {
    subject: "Recibimos tu pedido de instalación de cargador",
    html: plantilla(`
          <p style="margin:0 0 14px;">Hola ${nombre},</p>
          <p style="margin:0 0 14px;">Recibimos tu pedido para instalar el cargador de tu auto eléctrico en
            <strong>${esc(`${r.localidad}, ${r.departamento}`)}</strong>, con el video que subiste.</p>
          <p style="margin:0 0 14px;">${r.enZona ? "Vamos a revisar la agenda" : "Como queda fuera de la zona metropolitana, vamos a revisar la agenda"} y te escribimos
            en los próximos días para coordinar una fecha.</p>
          <p style="margin:0 0 4px;color:#4b5563;">Cualquier consulta, respondé este correo.</p>
          ${FIRMA}`),
  };
}

async function mandarMailCliente(r: Reserva): Promise<void> {
  const m = mailCliente(r);
  await sendEmail({ to: r.email, subject: m.subject, html: m.html, type: "client_facing" });
}

async function enviarMails(r: Reserva, c: ConfigCargadores): Promise<void> {
  await mandarMailCliente(r);

  if (c.avisarA.length === 0) return;
  const filas = [
    ["Pidió", cuandoTexto(r)],
    ["Cliente", r.nombre],
    ["Celular", r.celular],
    ["Mail", r.email],
    ["Dirección", `${r.direccion}, ${r.localidad}, ${r.departamento}`],
    ["Cargador", cargadorTexto(r)],
    ["Auto", r.modeloAuto ?? "-"],
    ["Comentario", r.notas ?? "-"],
  ]
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#6b7280;">${k}</td><td>${esc(v)}</td></tr>`)
    .join("");
  await sendEmail({
    to: c.avisarA,
    subject:
      r.estado === EstadoReservaCargador.PENDIENTE
        ? `Cargador para aprobar: ${r.nombre} · ${r.fecha ? describirDia(r.fecha) : ""}`
        : `Cargador a confirmar${r.enZona ? "" : " (fuera de zona)"}: ${r.nombre} · ${r.localidad}`,
    html: plantilla(`<table style="font-size:14px;">${filas}</table>
      <p style="margin:16px 0 0;">El video y los botones para aprobar o rechazar están en Voltia PM → Admin → Agenda de cargadores.</p>`),
  });
}

// ── Gestión interna ────────────────────────────────────────────────────────

export async function listarReservas(filtro: { incluirCerradas?: boolean }) {
  const reservas = await prisma.reservaCargador.findMany({
    where: filtro.incluirCerradas
      ? {}
      : { estado: { notIn: [EstadoReservaCargador.CANCELADA, EstadoReservaCargador.RECHAZADA] } },
    orderBy: [{ fecha: { sort: "asc", nulls: "first" } }, { createdAt: "desc" }],
    take: 300,
  });
  const [leads, videos] = await Promise.all([
    prisma.salesLead.findMany({
      where: { id: { in: reservas.map((r) => r.leadId).filter((x): x is string => !!x) } },
      select: { id: true, code: true },
    }),
    prisma.projectVideo.findMany({
      where: { id: { in: reservas.map((r) => r.videoId).filter((x): x is string => !!x) }, deletedAt: null },
      select: { id: true, processingStatus: true, durationSeconds: true },
    }),
  ]);
  const codigo = new Map(leads.map((l) => [l.id, l.code]));
  const video = new Map(videos.map((v) => [v.id, v]));
  return reservas.map((r) => ({
    ...r,
    fecha: toDateOnlyString(r.fecha),
    leadCode: r.leadId ? (codigo.get(r.leadId) ?? null) : null,
    video: r.videoId ? (video.get(r.videoId) ?? null) : null,
  }));
}

/**
 * Los pedidos de un lead, el más nuevo primero, para la caja "Pedido de
 * instalación" del panel del lead: desde ahí se aprueba o se rechaza sin ir a
 * Admin. Mismo formato que `listarReservas()`.
 */
export async function reservasDeLead(leadId: string) {
  const reservas = await prisma.reservaCargador.findMany({
    where: { leadId },
    orderBy: { createdAt: "desc" },
    take: 10,
  });
  const videos = await prisma.projectVideo.findMany({
    where: { id: { in: reservas.map((r) => r.videoId).filter((x): x is string => !!x) }, deletedAt: null },
    select: { id: true, processingStatus: true, durationSeconds: true },
  });
  const video = new Map(videos.map((v) => [v.id, v]));
  return reservas.map((r) => ({
    ...r,
    fecha: toDateOnlyString(r.fecha),
    leadCode: null,
    video: r.videoId ? (video.get(r.videoId) ?? null) : null,
  }));
}

async function buscar(id: string): Promise<Reserva> {
  const r = await prisma.reservaCargador.findUnique({ where: { id } });
  if (!r) throw notFound("RESERVA_NOT_FOUND", "La reserva no existe.");
  return r;
}

async function auditarEnLead(r: Reserva, userId: string, description: string) {
  if (!r.leadId) return;
  await createAuditEntry({
    entityType: AuditEntityType.lead,
    entityId: r.leadId,
    action: AuditAction.updated,
    userId,
    description,
  }).catch(() => undefined);
}

/**
 * Aprueba una reserva pendiente para el día y la franja que pidió el cliente:
 * queda CONFIRMADA, aparece en el Calendario de obras, se anota en Google y
 * se le manda la confirmación al cliente.
 */
export async function aprobarReserva(id: string, user: { id: string }) {
  const r = await buscar(id);
  if (r.estado !== EstadoReservaCargador.PENDIENTE || !r.fecha) {
    throw conflict("RESERVA_NO_PENDIENTE", "Solo se puede aprobar una reserva pendiente.");
  }

  const lead = r.leadId ? await prisma.salesLead.findUnique({ where: { id: r.leadId }, select: { code: true } }) : null;
  const evento = await crearAgendaEvento({
    tipo: TipoEventoAgenda.CARGADOR_EV,
    titulo: `Cargador: ${r.nombre} · ${r.localidad}${r.horario ? ` (${r.horario})` : ""}`,
    fechas: [r.fecha],
    notas: detalleReserva(r, lead?.code ?? null).join("\n"),
    userId: user.id,
  });

  const aprobada = await prisma.reservaCargador.update({
    where: { id },
    data: {
      estado: EstadoReservaCargador.CONFIRMADA,
      aprobadaEn: new Date(),
      aprobadaPorId: user.id,
      agendaEventoId: evento.id,
    },
  });

  await anotarEnGoogle(aprobada).catch((err) =>
    console.error("[cargadores] no se pudo anotar la reserva en Google Calendar:", err),
  );
  void mandarMailCliente(aprobada).catch((err) => console.error("[cargadores] fallo el mail de confirmación:", err));
  void avisarAprobacion(aprobada, user.id).catch((err) =>
    console.error("[cargadores] fallo el aviso interno de aprobación:", err),
  );
  await auditarEnLead(aprobada, user.id, `Se aprobó la instalación de cargador del ${cuandoTexto(aprobada)}`);
  return aprobada;
}

/**
 * Aviso a los mismos mails que reciben "Cargador para aprobar": quién la aprobó
 * y para cuándo. Varias personas pueden aprobar, y sin esto los demás no se
 * enteran de que ya se resolvió.
 */
async function avisarAprobacion(r: Reserva, aprobadorId: string): Promise<void> {
  const c = await leerConfig();
  if (c.avisarA.length === 0 || !r.fecha) return;
  const aprobador = await prisma.user.findUnique({ where: { id: aprobadorId }, select: { name: true } });
  const quien = aprobador?.name ?? "Alguien del equipo";
  await sendEmail({
    to: c.avisarA,
    subject: `Cargador aprobado: ${r.nombre} · ${describirDia(r.fecha)}`,
    html: plantilla(`
          <p style="margin:0 0 14px;"><strong>${esc(quien)}</strong> aprobó la instalación de cargador de <strong>${esc(r.nombre)}</strong>:</p>
          ${cajaCuando(r)}
          <p style="margin:0 0 14px;">Al cliente ya le llegó el mail de confirmación y la instalación quedó en el Calendario de obras. No hace falta hacer nada más con esta reserva.</p>
          <p style="margin:0;color:#4b5563;">Celular del cliente: ${esc(r.celular)}</p>`),
  });
}

/** Rechaza una reserva pendiente o a confirmar: libera el lugar y le avisa al cliente. */
export async function rechazarReserva(id: string, motivo: string | null, user: { id: string }) {
  const r = await buscar(id);
  if (r.estado !== EstadoReservaCargador.PENDIENTE && r.estado !== EstadoReservaCargador.A_CONFIRMAR) {
    throw conflict("RESERVA_NO_PENDIENTE", "Solo se puede rechazar una reserva pendiente o a confirmar.");
  }
  const rechazada = await prisma.reservaCargador.update({
    where: { id },
    data: { estado: EstadoReservaCargador.RECHAZADA, rechazadaEn: new Date(), motivoRechazo: motivo?.trim() || null },
  });
  void mandarMailCliente(rechazada).catch((err) => console.error("[cargadores] fallo el mail de rechazo:", err));
  await auditarEnLead(
    rechazada,
    user.id,
    `Se rechazó la solicitud de instalación de cargador${rechazada.motivoRechazo ? `: ${rechazada.motivoRechazo}` : ""}`,
  );
  return rechazada;
}

/**
 * Cancela una reserva (la pidió el cliente, o se reprograma por fuera). Saca el
 * evento del Calendario de obras y de Google. No le manda mail al cliente: la
 * cancelación se habla con él.
 */
export async function cancelarReserva(id: string, user: { id: string }) {
  const r = await buscar(id);
  if (r.estado === EstadoReservaCargador.CANCELADA) return r;

  const actualizada = await prisma.reservaCargador.update({
    where: { id },
    data: { estado: EstadoReservaCargador.CANCELADA, canceladaEn: new Date(), googleEventId: null, agendaEventoId: null },
  });
  if (r.agendaEventoId) {
    await eliminarAgendaEvento({ id: r.agendaEventoId, userId: user.id }).catch((err) =>
      console.error("[cargadores] no se pudo sacar el evento del calendario:", err),
    );
  }
  if (r.googleEventId) {
    await borrarEvento(r.googleEventId).catch((err) =>
      console.error("[cargadores] no se pudo borrar el evento de Google Calendar:", err),
    );
  }
  await auditarEnLead(r, user.id, `Se canceló la reserva de instalación de cargador${r.fecha ? ` del ${describirDia(r.fecha)}` : ""}`);
  return actualizada;
}
