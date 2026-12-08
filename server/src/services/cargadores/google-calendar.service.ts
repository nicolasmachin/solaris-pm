// Calendario de Google de la agenda de cargadores.
//
// Un calendario creado en la cuenta de Workspace de Voltia ("Cargadores
// Voltia") y compartido con una cuenta de servicio de Google Cloud con permiso
// de "Hacer cambios en los eventos". Sirve para dos cosas:
//   - cada reserva con día crea su evento ahí, y cancelarla lo borra;
//   - lo que el equipo agenda a mano en ese calendario bloquea la agenda
//     pública: un evento de día entero saca el día, uno con hora saca la
//     franja con la que se superpone.
//
// Sin credenciales todo esto no hace nada: la agenda funciona igual, solo con
// sus reservas y sus días bloqueados.
//
// Variables (en el .env del server, nunca en el repo):
//   GOOGLE_CARGADORES_CALENDAR_ID   id del calendario (Configuración del calendario → Integrar el calendario)
//   GOOGLE_CARGADORES_CREDENTIALS   JSON de la clave de la cuenta de servicio, en base64

import { createSign } from "node:crypto";

const TZ = "America/Montevideo";
/** Uruguay no tiene horario de verano: el offset es fijo. */
const OFFSET = "-03:00";
const SCOPE = "https://www.googleapis.com/auth/calendar.events";
const API = "https://www.googleapis.com/calendar/v3";
const TIMEOUT_MS = 8000;
/** Marca de los eventos que crea Voltia PM, para no contarlos dos veces. */
const PROP_RESERVA = "voltiaReservaCargador";

interface Credenciales {
  client_email: string;
  private_key: string;
}

function config(): { calendarId: string; cred: Credenciales } | null {
  const calendarId = process.env.GOOGLE_CARGADORES_CALENDAR_ID?.trim();
  const raw = process.env.GOOGLE_CARGADORES_CREDENTIALS?.trim();
  if (!calendarId || !raw) return null;
  try {
    const json = raw.startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8");
    const cred = JSON.parse(json) as Partial<Credenciales>;
    if (!cred.client_email || !cred.private_key) return null;
    return { calendarId, cred: { client_email: cred.client_email, private_key: cred.private_key } };
  } catch {
    console.error("[cargadores/google] GOOGLE_CARGADORES_CREDENTIALS no es un JSON válido.");
    return null;
  }
}

export function googleConfigurado(): boolean {
  return config() !== null;
}

// ── Token ──────────────────────────────────────────────────────────────────

let token: { valor: string; vence: number } | null = null;

async function accessToken(cred: Credenciales): Promise<string> {
  if (token && token.vence > Date.now() + 60_000) return token.valor;
  const ahora = Math.floor(Date.now() / 1000);
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const sinFirma = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({
    iss: cred.client_email,
    scope: SCOPE,
    aud: "https://oauth2.googleapis.com/token",
    iat: ahora,
    exp: ahora + 3600,
  })}`;
  const firma = createSign("RSA-SHA256").update(sinFirma).sign(cred.private_key, "base64url");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${sinFirma}.${firma}`,
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`token de Google: HTTP ${res.status} ${await res.text()}`);
  const data = (await res.json()) as { access_token: string; expires_in: number };
  token = { valor: data.access_token, vence: Date.now() + data.expires_in * 1000 };
  return token.valor;
}

async function llamar<T>(metodo: string, ruta: string, body?: unknown): Promise<T | null> {
  const cfg = config();
  if (!cfg) return null;
  const res = await fetch(`${API}/calendars/${encodeURIComponent(cfg.calendarId)}${ruta}`, {
    method: metodo,
    headers: {
      Authorization: `Bearer ${await accessToken(cfg.cred)}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  // Borrar algo que ya no está (lo borraron a mano en Google) no es un error.
  if (metodo === "DELETE" && (res.status === 404 || res.status === 410)) return null;
  if (!res.ok) throw new Error(`Google Calendar ${metodo} ${ruta.split("?")[0]}: HTTP ${res.status} ${await res.text()}`);
  return res.status === 204 ? null : ((await res.json()) as T);
}

// ── Horas de una franja ─────────────────────────────────────────────────────

/**
 * Saca las horas del texto de la franja ("9 a 13 h", "14:30 a 18"). Si el
 * texto no se entiende devuelve null y la franja se trata como el día entero.
 */
export function horasDeFranja(horario: string): { inicio: string; fin: string } | null {
  const m = horario.match(/(\d{1,2})(?:[:.](\d{2}))?\s*(?:a|-|–|al)\s*(\d{1,2})(?:[:.](\d{2}))?/i);
  if (!m) return null;
  const hh = (h: string, mm?: string) => `${h.padStart(2, "0")}:${mm ?? "00"}`;
  const inicio = hh(m[1], m[2]);
  const fin = hh(m[3], m[4]);
  if (+m[1] > 23 || +m[3] > 24 || inicio >= fin) return null;
  return { inicio, fin };
}

// ── Lo que está ocupado ─────────────────────────────────────────────────────

interface EventoGoogle {
  id: string;
  status?: string;
  start?: { date?: string; dateTime?: string };
  end?: { date?: string; dateTime?: string };
  extendedProperties?: { private?: Record<string, string> };
}

/** Un tramo ocupado, en milisegundos. */
export interface Ocupado {
  desde: number;
  hasta: number;
}

let cache: { clave: string; vence: number; ocupado: Ocupado[] } | null = null;
const CACHE_MS = 90_000;

/**
 * Tramos ocupados por eventos cargados a mano en el calendario, entre dos
 * fechas (inclusive). Los eventos que crea Voltia PM por cada reserva no
 * cuentan: esas reservas ya se descuentan solas.
 *
 * Devuelve null si Google no está configurado o no contesta: en ese caso la
 * agenda sigue con lo que sabe (sus reservas y sus días bloqueados).
 */
export async function tramosOcupados(desdeIso: string, hastaIso: string, opts?: { fresco?: boolean }): Promise<Ocupado[] | null> {
  if (!googleConfigurado()) return null;
  const clave = `${desdeIso}|${hastaIso}`;
  if (!opts?.fresco && cache && cache.clave === clave && cache.vence > Date.now()) return cache.ocupado;

  try {
    const ocupado: Ocupado[] = [];
    let pageToken: string | undefined;
    do {
      const q = new URLSearchParams({
        timeMin: `${desdeIso}T00:00:00${OFFSET}`,
        timeMax: `${hastaIso}T23:59:59${OFFSET}`,
        singleEvents: "true",
        maxResults: "2500",
        timeZone: TZ,
      });
      if (pageToken) q.set("pageToken", pageToken);
      const data = await llamar<{ items?: EventoGoogle[]; nextPageToken?: string }>("GET", `/events?${q}`);
      for (const e of data?.items ?? []) {
        if (e.status === "cancelled") continue;
        if (e.extendedProperties?.private?.[PROP_RESERVA]) continue;
        const t = tramo(e);
        if (t) ocupado.push(t);
      }
      pageToken = data?.nextPageToken;
    } while (pageToken);

    cache = { clave, vence: Date.now() + CACHE_MS, ocupado };
    return ocupado;
  } catch (err) {
    console.error("[cargadores/google] no se pudo leer el calendario:", err);
    return null;
  }
}

function tramo(e: EventoGoogle): Ocupado | null {
  // Día entero: start.date y end.date (el end es exclusivo, el día siguiente).
  if (e.start?.date && e.end?.date) {
    return {
      desde: Date.parse(`${e.start.date}T00:00:00${OFFSET}`),
      hasta: Date.parse(`${e.end.date}T00:00:00${OFFSET}`),
    };
  }
  if (e.start?.dateTime && e.end?.dateTime) {
    return { desde: Date.parse(e.start.dateTime), hasta: Date.parse(e.end.dateTime) };
  }
  return null;
}

/** Inicio y fin, en ms, de una franja de un día. Sin horas entendibles, el día entero. */
export function limitesFranja(fechaIso: string, horario: string): Ocupado {
  const h = horasDeFranja(horario);
  const inicio = h?.inicio ?? "00:00";
  const fin = h?.fin ?? "24:00";
  const desde = Date.parse(`${fechaIso}T${inicio}:00${OFFSET}`);
  const hasta = fin === "24:00" ? desde + (24 * 60 - minutos(inicio)) * 60_000 : Date.parse(`${fechaIso}T${fin}:00${OFFSET}`);
  return { desde, hasta };
}

function minutos(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function seSuperpone(a: Ocupado, ocupado: Ocupado[]): boolean {
  return ocupado.some((o) => o.desde < a.hasta && o.hasta > a.desde);
}

/** Después de crear o borrar un evento la próxima consulta va a Google de nuevo. */
function olvidarCache() {
  cache = null;
}

// ── Eventos de las reservas ─────────────────────────────────────────────────

export interface EventoReserva {
  reservaId: string;
  fechaIso: string;
  horario: string;
  titulo: string;
  descripcion: string;
  lugar: string;
}

/** Crea el evento de una reserva. Devuelve su id, o null si Google no está configurado. */
export async function crearEventoReserva(r: EventoReserva): Promise<string | null> {
  if (!googleConfigurado()) return null;
  const h = horasDeFranja(r.horario);
  const fin = new Date(`${r.fechaIso}T00:00:00Z`);
  fin.setUTCDate(fin.getUTCDate() + 1);
  const cuando = h
    ? {
        start: { dateTime: `${r.fechaIso}T${h.inicio}:00${OFFSET}`, timeZone: TZ },
        end: { dateTime: `${r.fechaIso}T${h.fin}:00${OFFSET}`, timeZone: TZ },
      }
    : { start: { date: r.fechaIso }, end: { date: fin.toISOString().slice(0, 10) } };
  const ev = await llamar<{ id: string }>("POST", "/events", {
    summary: r.titulo,
    description: r.descripcion,
    location: r.lugar,
    ...cuando,
    extendedProperties: { private: { [PROP_RESERVA]: r.reservaId } },
  });
  olvidarCache();
  return ev?.id ?? null;
}

export async function borrarEvento(eventId: string): Promise<void> {
  if (!googleConfigurado()) return;
  await llamar("DELETE", `/events/${encodeURIComponent(eventId)}`);
  olvidarCache();
}

/** Para la pantalla de Admin: si está conectado y si Google contesta. */
export async function estadoGoogle(): Promise<{ estado: "NO_CONFIGURADO" | "CONECTADO" | "ERROR"; detalle?: string }> {
  if (!googleConfigurado()) return { estado: "NO_CONFIGURADO" };
  try {
    await llamar("GET", `/events?maxResults=1&timeMin=${encodeURIComponent(new Date().toISOString())}`);
    return { estado: "CONECTADO" };
  } catch (err) {
    return { estado: "ERROR", detalle: err instanceof Error ? err.message.slice(0, 300) : String(err) };
  }
}
