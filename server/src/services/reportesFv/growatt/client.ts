// Cliente HTTP de la Growatt Open API v1.
//
// fetch nativo (sin el SDK Python ni dependencia nueva). Token OBLIGATORIO por
// env — en el script original estaba hardcodeado, acá no. Cada request reintenta
// con backoff y respeta el rate limit (error_code 10012 = "frequently access").
//
// Hallazgos de la bitácora que condicionan el diseño:
//   - meter_data devuelve SÓLO el último día de un rango → hay que iterar día a día.
//   - plant/list pagina de a 20 por default → perpage=100.
//   - rate limit fuerte: pausa entre llamadas + backoff en 10012.

import { AppError } from "../../../utils/errors.js";
import type { MuestraMedidor } from "./metricas.js";

const BASE = process.env.GROWATT_API_BASE || "https://openapi.growatt.com/v1";
const PAUSA_MS = Number(process.env.REPORTES_FV_GROWATT_PAUSA_MS ?? 700);
const REINTENTOS = 5;

function requireToken(): string {
  const token = process.env.GROWATT_API_TOKEN;
  if (!token) {
    throw new AppError(
      500,
      "GROWATT_NOT_CONFIGURED",
      "Falta GROWATT_API_TOKEN. Configurá el token de la Growatt Open API para poder ingerir datos.",
    );
  }
  return token;
}

const dormir = (ms: number) => new Promise((r) => setTimeout(r, ms));

export interface PlantaGrowatt {
  plantId: string;
  name: string;
  status?: string | null;
  peakPowerKw?: number | null;
  city?: string | null;
  country?: string | null;
  /** Potencia de ahora (W), energía total (kWh) y estado crudo (1 en línea, 4 desconectada). Los usa el vigía de Soporte. */
  potenciaW?: number | null;
  energiaTotalKwh?: number | null;
  statusNum?: number | null;
}

/**
 * GET a la Open API con retry. Growatt envuelve todo en
 * `{ error_code, error_msg, data }`. error_code 0 = ok. `data` es lo que
 * devolvemos. Reintenta ante error de red o error_code != 0 (incluye rate limit).
 */
async function pedir(
  metodo: "GET" | "POST",
  endpoint: string,
  params: Record<string, string | number>,
): Promise<any> {
  const token = requireToken();
  const url = new URL(`${BASE}/${endpoint}`);
  if (metodo === "GET") {
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  }

  let ultimoError: unknown = null;
  for (let intento = 1; intento <= REINTENTOS; intento++) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30_000);
      let payload: any;
      try {
        const init: RequestInit = { headers: { Token: token }, signal: controller.signal };
        if (metodo === "POST") {
          const body = new URLSearchParams();
          for (const [k, v] of Object.entries(params)) body.set(k, String(v));
          init.method = "POST";
          init.headers = { Token: token, "Content-Type": "application/x-www-form-urlencoded" };
          init.body = body;
        }
        const res = await fetch(url, init);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        payload = await res.json();
      } finally {
        clearTimeout(timeout);
      }

      const errorCode = payload?.error_code;
      if (errorCode !== 0 && errorCode !== undefined) {
        // 10012 = frequently_access (rate limit) → reintentar con más pausa.
        throw new Error(`error_code=${errorCode} error_msg=${payload?.error_msg ?? ""}`);
      }
      return payload?.data ?? payload;
    } catch (err) {
      ultimoError = err;
      if (intento < REINTENTOS) {
        // El rate limit de Growatt es MUCHO más duro de lo que sugiere su
        // documentación: medido contra la API real, una corrida de 44 plantas a
        // ~1,4 req/s hizo que 40 fallaran con 10012 incluso reintentando. Hay
        // que darle segundos de aire, no milisegundos; para el resto de los
        // errores (red, 5xx) el backoff corto de siempre alcanza.
        const esRateLimit = err instanceof Error && err.message.includes("10012");
        await dormir(esRateLimit ? Math.min(4000 * intento, 20_000) : Math.min(1500 * intento, 5000));
      }
    }
  }
  throw new AppError(
    502,
    "GROWATT_API_ERROR",
    `Growatt no respondió a ${endpoint} tras ${REINTENTOS} intentos: ${
      ultimoError instanceof Error ? ultimoError.message : String(ultimoError)
    }`,
  );
}

const get = (endpoint: string, params: Record<string, string | number>) =>
  pedir("GET", endpoint, params);

export const growattPostCrudo = (endpoint: string, params: Record<string, string | number>) => post(endpoint, params);
const post = (endpoint: string, params: Record<string, string | number>) =>
  pedir("POST", endpoint, params);

/** Inventario completo de plantas visibles con el token, paginado. */
export async function listarPlantas(): Promise<PlantaGrowatt[]> {
  const plantas: PlantaGrowatt[] = [];
  let pagina = 1;
  let totalEsperado: number | null = null;

  while (true) {
    const data = await get("plant/list", {
      page: pagina,
      perpage: 100,
      search_type: "",
      search_keyword: "",
    });
    const lista: any[] = data?.plants ?? [];
    if (totalEsperado == null) totalEsperado = Number(data?.count ?? lista.length);
    if (lista.length === 0) break;

    for (const p of lista) {
      plantas.push({
        plantId: String(p.plant_id ?? p.plantId),
        name: String(p.name ?? p.plant_name ?? `Planta ${p.plant_id}`),
        status: p.status != null ? String(p.status) : null,
        peakPowerKw: p.peak_power != null ? Number(p.peak_power) : null,
        city: p.city != null ? String(p.city) : null,
        country: p.country != null ? String(p.country) : null,
        potenciaW: p.current_power != null && Number.isFinite(Number(p.current_power)) ? Number(p.current_power) : null,
        energiaTotalKwh:
          p.total_energy != null && Number.isFinite(Number(p.total_energy)) ? Number(p.total_energy) : null,
        statusNum: p.status != null && Number.isFinite(Number(p.status)) ? Number(p.status) : null,
      });
    }
    if (plantas.length >= (totalEsperado ?? 0)) break;
    pagina++;
    await dormir(PAUSA_MS);
  }
  return plantas;
}

export interface DetallePlanta {
  /** Cuenta de Growatt dueña de la planta. */
  userId: number | null;
  name: string | null;
  peakPowerKw: number | null;
  city: string | null;
  country: string | null;
  /** Alta de la planta en Growatt (YYYY-MM-DD). */
  creadaEn: string | null;
}

/**
 * Detalle de una planta. Es el único endpoint que dice de QUÉ CUENTA es:
 * `plant/list` no devuelve el dueño, así que sin esto no hay forma de
 * distinguir las plantas propias de las de otra empresa que el token también
 * alcanza. Se pide una sola vez por planta, no en cada sincronización.
 */
export async function detallePlanta(plantId: string): Promise<DetallePlanta> {
  const d = await get("plant/details", { plant_id: plantId });
  const num = (v: unknown): number | null => {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };
  const texto = (v: unknown): string | null => {
    const s = typeof v === "string" ? v.trim() : "";
    return s === "" ? null : s;
  };
  return {
    userId: num(d?.user_id),
    name: texto(d?.name),
    peakPowerKw: num(d?.peak_power),
    city: texto(d?.city),
    country: texto(d?.country),
    creadaEn: texto(d?.create_date),
  };
}

/** Generación mensual (kWh) de una planta para el rango [inicio, fin] del mes. */
export async function generacionMensual(
  plantId: string,
  inicio: string,
  fin: string,
): Promise<number | null> {
  const data = await get("plant/energy", {
    plant_id: plantId,
    start_date: inicio,
    end_date: fin,
    time_unit: "month",
  });
  const energys: any[] = data?.energys ?? [];
  if (energys.length === 0) return null;
  const e = Number(energys[0]?.energy);
  return Number.isFinite(e) ? e : null;
}

/**
 * Generación diaria (kWh por día) de un rango, vía plant/energy time_unit=day.
 * La API sólo acepta rangos de ≤7 días, así que se itera en tramos. Devuelve un
 * mapa día(YYYY-MM-DD) → kWh. Requests: ceil(dias/7).
 */
export async function generacionDiaria(
  plantId: string,
  desde: string,
  hasta: string,
  onRequest?: () => void,
): Promise<Map<string, number>> {
  const out = new Map<string, number>();
  let inicio = new Date(`${desde}T00:00:00.000Z`);
  const fin = new Date(`${hasta}T00:00:00.000Z`);

  while (inicio <= fin) {
    // Tramo de hasta 7 días.
    const tramoFin = new Date(inicio);
    tramoFin.setUTCDate(tramoFin.getUTCDate() + 6);
    const tramoFinReal = tramoFin > fin ? fin : tramoFin;

    onRequest?.();
    const data = await get("plant/energy", {
      plant_id: plantId,
      start_date: inicio.toISOString().slice(0, 10),
      end_date: tramoFinReal.toISOString().slice(0, 10),
      time_unit: "day",
    });
    const energys: any[] = data?.energys ?? [];
    for (const e of energys) {
      const dia = String(e?.date ?? e?.time ?? "").slice(0, 10);
      const kwh = Number(e?.energy);
      if (dia && Number.isFinite(kwh)) out.set(dia, kwh);
    }

    inicio = new Date(tramoFinReal);
    inicio.setUTCDate(inicio.getUTCDate() + 1);
    await dormir(PAUSA_MS);
  }
  return out;
}

export interface DispositivoGrowatt {
  deviceSn: string;
  dataloggerSn: string | null;
  /** 1=inverter, 3=other (el medidor), 4=max, 5=sph, 7=min/TLX. */
  tipo: number;
  model: string | null;
  /** El servidor de Growatt no ve el equipo. De noche es NORMAL: el datalogger
   *  se alimenta del inversor y sólo transmite con sol. */
  lost: boolean | null;
  status: number | null;
  ultimoDatoEn: Date | null;
}

/**
 * Todos los dispositivos de una planta. Un único request que sirve para dos
 * cosas: encontrar los dataloggers del smart meter (lo que se hacía antes) y
 * conocer el estado del inversor, que antes se descartaba.
 */
export async function listarDispositivos(plantId: string): Promise<DispositivoGrowatt[]> {
  const data = await get("device/list", { plant_id: plantId });
  const devices: any[] = data?.devices ?? [];
  return devices.map((d) => ({
    deviceSn: String(d?.device_sn ?? "").trim(),
    dataloggerSn: d?.datalogger_sn ? String(d.datalogger_sn).trim() : null,
    tipo: Number(d?.type),
    model: d?.model ? String(d.model) : null,
    lost: typeof d?.lost === "boolean" ? d.lost : null,
    status: d?.status != null && d.status !== "" ? Number(d.status) : null,
    ultimoDatoEn: parsearFechaGrowatt(d?.last_update_time),
  }));
}

/**
 * "2026-08-07 12:16:22" en hora local de la planta (Uruguay, GMT-3 fijo, sin
 * horario de verano). Se interpreta explícitamente en -03:00 en vez de dejarlo
 * al TZ del proceso, que en Docker es UTC.
 */
function parsearFechaGrowatt(v: unknown): Date | null {
  if (typeof v !== "string" || v.trim() === "") return null;
  const m = v.trim().match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/);
  if (!m) return null;
  const d = new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6] ?? "00"}-03:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Dataloggers de smart meter (type === 3) de una planta. */
export async function dataloggersSmartMeter(plantId: string): Promise<string[]> {
  const devices = await listarDispositivos(plantId);
  const out: string[] = [];
  for (const d of devices) {
    if (d.tipo !== 3) continue;
    if (d.dataloggerSn && !out.includes(d.dataloggerSn)) out.push(d.dataloggerSn);
  }
  return out;
}

export interface EstadoInversorGrowatt {
  faultCode: number | null;
  warnCode: number | null;
  /** Texto de Growatt, en inglés. "Unknown" cuando no hay falla. */
  faultTexto: string | null;
  warnTexto: string | null;
  /** "Normal", "Waiting", "Fault"… */
  statusText: string | null;
  status: number | null;
  ultimoDatoEn: Date | null;
}

/**
 * Estado detallado de un inversor MIN/TLX. Es el único endpoint de la Open API
 * v1 que expone códigos de falla (no existe `inverter/alarm` ni `device/fault`),
 * y es **POST con form body**: por GET devuelve HTTP 405.
 *
 * Se pide sólo para inversores ya sospechosos, no para toda la flota: es un
 * request extra y el rate limit de Growatt es agresivo.
 */
export async function estadoInversor(deviceSn: string): Promise<EstadoInversorGrowatt | null> {
  const data = await post("device/tlx/tlx_last_data", { tlx_sn: deviceSn });
  // La API envuelve la muestra en un objeto cuyo nombre varía según el modelo.
  const d = data?.tlx ?? data?.data ?? data;
  if (!d || typeof d !== "object") return null;

  const num = (v: unknown): number | null => {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };
  // "Unknown" es lo que devuelve Growatt cuando NO hay falla: tratarlo como
  // texto real llenaría el panel de "Unknown" sin significar nada.
  const texto = (v: unknown): string | null => {
    const s = typeof v === "string" ? v.trim() : "";
    return s === "" || s.toLowerCase() === "unknown" ? null : s;
  };

  return {
    faultCode: num(d.faultCode ?? d.faultType ?? d.fault_code),
    warnCode: num(d.warnCode ?? d.newWarnCode ?? d.warn_code),
    faultTexto: texto(d.faultText ?? d.errorText),
    warnTexto: texto(d.warnText),
    statusText: texto(d.statusText),
    status: num(d.status),
    ultimoDatoEn: parsearFechaGrowatt(d.time ?? d.lastUpdateTimeText),
  };
}

/** Último dato de un inversor MIN (tipo 7) o MAX (tipo 4): lo que mira Soporte para confirmar un caso. */
export interface UltimoDatoInversor {
  ultimoDatoEn: Date | null;
  status: number | null;
  statusText: string | null;
  faultCode: number | null;
  faultTexto: string | null;
  /** Advertencia (no para el inversor): 401 = no ve el medidor. MIN; en MAX puede no venir. */
  warnCode: number | null;
  pacW: number | null;
  /** La mayor tensión de red de las fases (V). */
  vacMax: number | null;
  /** La mayor tensión de paneles de las entradas (V). */
  vpvMax: number | null;
}

/**
 * `tlx_last_data` (MIN) o `max_last_data` (MAX). POST con form body. Una
 * llamada por equipo: se pide solo para las plantas que el vigía ya marcó.
 * Verificado el 28-oct-2026 con los dos tipos: traen pac, vac1..3 (o vacr/s/t),
 * vpv1..16, time, status, statusText y el código de falla.
 */
export async function ultimoDatoInversor(deviceSn: string, tipo: number): Promise<UltimoDatoInversor | null> {
  const esMax = tipo === 4;
  const data = await post(esMax ? "device/max/max_last_data" : "device/tlx/tlx_last_data", {
    [esMax ? "max_sn" : "tlx_sn"]: deviceSn,
  });
  const d = (esMax ? data?.max : data?.tlx) ?? data?.data ?? data;
  if (!d || typeof d !== "object") return null;
  const num = (v: unknown): number | null => {
    const n = Number(v);
    return v !== null && v !== "" && Number.isFinite(n) ? n : null;
  };
  const max = (claves: string[]) => {
    const vals = claves.map((k) => num(d[k])).filter((v): v is number => v != null);
    return vals.length ? Math.max(...vals) : null;
  };
  const codigos = [d.faultCode, d.faultType, d.faultCode1, d.faultType1].map(num).filter((v): v is number => !!v);
  const texto = typeof d.errorText === "string" && d.errorText.toLowerCase() !== "unknown" ? d.errorText : null;
  return {
    ultimoDatoEn: parsearFechaGrowatt(d.time),
    status: num(d.status),
    statusText: typeof d.statusText === "string" ? d.statusText : null,
    faultCode: codigos[0] ?? null,
    faultTexto: texto,
    warnCode: num(d.warnCode ?? d.newWarnCode) || null,
    pacW: num(d.pac),
    vacMax: max(["vac1", "vac2", "vac3", "vacr", "vacs", "vact"]),
    vpvMax: max(Array.from({ length: 16 }, (_, i) => `vpv${i + 1}`)),
  };
}

/** Direcciones de medidores de un datalogger. */
export async function medidoresDeDatalogger(datalogSn: string): Promise<string[]> {
  const data = await get("device/ammeter/meter_list", { datalog_sn: datalogSn });
  const meters: any[] = data?.meters ?? [];
  return meters.map((m) => String(m?.address ?? "").trim()).filter(Boolean);
}

/**
 * Exportación (kWh inyectados a la red) de un día concreto.
 *
 * El medidor no da un total: da un acumulador que se reinicia cada día y sube a
 * lo largo de la jornada. El valor del día es el MÁXIMO de las muestras. Si el
 * datalogger no transmitió, devuelve null — que no es lo mismo que cero: cero
 * significa que la planta no inyectó, null que no medimos.
 */
export async function exportacionDelDia(
  datalogSn: string,
  address: string,
  dia: string,
): Promise<number | null> {
  const muestras = await muestrasDelDia(datalogSn, address, dia);
  let max: number | null = null;
  for (const m of muestras) {
    const v = Number(m?.reverseActiveTodayEnergy);
    if (Number.isFinite(v) && (max == null || v > max)) max = v;
  }
  return max;
}

/** Muestras de un medidor en un día concreto. */
export async function muestrasDelDia(
  datalogSn: string,
  address: string,
  dia: string,
): Promise<MuestraMedidor[]> {
  const data = await get("device/ammeter/meter_data", {
    datalog_sn: datalogSn,
    address,
    start_date: dia,
    end_date: dia,
  });
  return (data?.meter_data ?? []) as MuestraMedidor[];
}

// ─── Curva del día (cada 5 minutos) ──────────────────────────────────────────
//
// La vista de energía (pestaña "Hora") necesita la curva del día. La Open API la
// da por inversor —`tlx_data` para los MIN (tipo 7), `max_data` para los MAX
// (tipo 4)—, paginada de a 100 (más de 100 por página da error 10013) y ordenada
// del último registro al primero. Un día son ~290 registros: 3 páginas.
//
// Medido contra la API (13-oct-2026): 3 páginas seguidas con 2 s de pausa
// pasan; con ~1,3 s Growatt empieza a devolver vacío. Por eso la pausa propia.

const PAUSA_CURVA_MS = Number(process.env.GROWATT_PAUSA_CURVA_MS ?? 2000);
const MAX_PAGINAS_DIA = 5;

// Fila única para las consultas de curva dentro del proceso: la ficha, el
// portal y el guardado nocturno pueden pedir a la vez, y Growatt corta si se le
// pregunta seguido. Cada consulta espera a la anterior y deja PAUSA_CURVA_MS de
// aire. (El script de relleno corre en otro proceso: no conviene largarlo
// mientras corre el monitoreo de las 8.)
let colaCurva: Promise<unknown> = Promise.resolve();
let ultimaCurvaEn = 0;
function enFila<T>(tarea: () => Promise<T>): Promise<T> {
  const turno = colaCurva.then(async () => {
    const espera = ultimaCurvaEn + PAUSA_CURVA_MS - Date.now();
    if (espera > 0) await dormir(espera);
    try {
      return await tarea();
    } finally {
      ultimaCurvaEn = Date.now();
    }
  });
  colaCurva = turno.catch(() => undefined);
  return turno;
}

/**
 * Pide todas las páginas de un día. Si Growatt corta a mitad (rate limit: a
 * veces devuelve vacío en vez de error), se tira un error en vez de devolver el
 * día a medias: guardado así quedaría como un día cerrado incompleto para
 * siempre. Los registros repetidos (llega uno nuevo entre páginas) se descartan.
 */
async function paginasDelDia(
  pedirPagina: (page: number) => Promise<any>,
  extraer: (data: any) => any[],
  claveTiempo: (r: any) => unknown,
): Promise<any[]> {
  const crudos: any[] = [];
  let total = 0;
  for (let page = 1; page <= MAX_PAGINAS_DIA; page++) {
    const data = await enFila(() => pedirPagina(page));
    const lote = extraer(data);
    total = Math.max(total, Number(data?.count ?? 0));
    crudos.push(...lote);
    if (lote.length < 100 || (total > 0 && crudos.length >= total)) break;
  }
  if (total > 0 && crudos.length < total) {
    throw new AppError(502, "GROWATT_INCOMPLETO", `Growatt devolvió ${crudos.length} de ${total} registros del día`);
  }
  const vistos = new Set<string>();
  return crudos.filter((r) => {
    const k = String(claveTiempo(r) ?? "");
    if (vistos.has(k)) return false;
    vistos.add(k);
    return true;
  });
}

/** Un registro del inversor. Los campos del medidor solo vienen en los MIN. */
export interface MuestraInversor {
  ts: Date;
  /** Potencia de salida del inversor, W. */
  pac: number;
  /** La mayor tensión de paneles de las entradas, V (el vigía la usa para distinguir sombra de límite). */
  vpvMax: number | null;
  /** Consumo de la casa, W (MIN con medidor). */
  consumo: number | null;
  /** Tomado de la red, W (MIN con medidor). */
  deRed: number | null;
  /** Exportado a la red, W (MIN con medidor). */
  aRed: number | null;
  /** Acumulados del día, kWh. */
  genHoyKwh: number | null;
  consumoHoyKwh: number | null;
  deRedHoyKwh: number | null;
  aRedHoyKwh: number | null;
}

const numOrNull = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/** Registros de un inversor en un día, del primero al último. */
export async function muestrasInversorDelDia(
  deviceSn: string,
  tipo: number,
  dia: string,
): Promise<MuestraInversor[]> {
  const esMax = tipo === 4;
  const endpoint = esMax ? "device/max/max_data" : "device/tlx/tlx_data";
  const snParam = esMax ? "max_sn" : "tlx_sn";
  const crudos = await paginasDelDia(
    (page) => post(endpoint, { [snParam]: deviceSn, start_date: dia, end_date: dia, page, perpage: 100 }),
    (data) => data?.datas ?? data?.max_data ?? data?.tlx_data ?? [],
    (r) => r?.time,
  );
  const out: MuestraInversor[] = [];
  for (const r of crudos) {
    const ts = parsearFechaGrowatt(r?.time);
    if (!ts) continue;
    out.push({
      ts,
      pac: numOrNull(r?.pac) ?? 0,
      vpvMax: (() => {
        const vs = Array.from({ length: 16 }, (_, i) => numOrNull(r?.[`vpv${i + 1}`])).filter((v): v is number => v != null);
        return vs.length ? Math.max(...vs) : null;
      })(),
      consumo: esMax ? null : numOrNull(r?.pacToLocalLoad),
      deRed: esMax ? null : numOrNull(r?.pacToUserTotal),
      aRed: esMax ? null : numOrNull(r?.pacToGridTotal),
      genHoyKwh: numOrNull(r?.eacToday),
      consumoHoyKwh: esMax ? null : numOrNull(r?.elocalLoadToday),
      deRedHoyKwh: esMax ? null : numOrNull(r?.etoUserToday),
      aRedHoyKwh: esMax ? null : numOrNull(r?.etoGridToday),
    });
  }
  return out.sort((a, b) => a.ts.getTime() - b.ts.getTime());
}

/** Un registro del medidor (smart meter aparte, el que usan los MAX). */
export interface MuestraMedidorCurva {
  ts: Date;
  /** Potencia tomada de la red, W. Al exportar el medidor marca 0, no negativo. */
  deRed: number | null;
  /** Acumulados del día, kWh. */
  deRedHoyKwh: number | null;
  aRedHoyKwh: number | null;
}

/** Registros del medidor en un día, del primero al último (paginado de a 100). */
export async function muestrasMedidorCurva(
  datalogSn: string,
  address: string,
  dia: string,
): Promise<MuestraMedidorCurva[]> {
  const crudos = await paginasDelDia(
    (page) =>
      get("device/ammeter/meter_data", { datalog_sn: datalogSn, address, start_date: dia, end_date: dia, page, perpage: 100 }),
    (data) => data?.meter_data ?? [],
    (r) => r?.timeText ?? r?.time,
  );
  const out: MuestraMedidorCurva[] = [];
  for (const r of crudos) {
    const ts = parsearFechaGrowatt(r?.timeText ?? r?.time);
    if (!ts) continue;
    out.push({
      ts,
      deRed: numOrNull(r?.activePower),
      deRedHoyKwh: numOrNull(r?.positiveActiveTodayEnergy),
      aRedHoyKwh: numOrNull(r?.reverseActiveTodayEnergy),
    });
  }
  return out.sort((a, b) => a.ts.getTime() - b.ts.getTime());
}

/** Una lectura del medidor aparte: cuándo y cuánto lleva comprado "hoy". */
export interface LecturaMedidor {
  ts: Date;
  deRedHoyKwh: number;
}

/**
 * Lectura más nueva del medidor en un día y cuántas tiene. Growatt devuelve las
 * más nuevas primero, así que con perpage=1 alcanza una consulta (y la última
 * página es la más vieja).
 */
async function lecturaMedidor(datalogSn: string, address: string, dia: string, page: number) {
  const data = await enFila(() =>
    get("device/ammeter/meter_data", { datalog_sn: datalogSn, address, start_date: dia, end_date: dia, page, perpage: 1 }),
  );
  const r = data?.meter_data?.[0];
  const ts = parsearFechaGrowatt(r?.timeText ?? r?.time);
  const deRedHoyKwh = numOrNull(r?.positiveActiveTodayEnergy);
  const count = Number(data?.count ?? 0);
  return { count, lectura: ts && deRedHoyKwh !== null ? ({ ts, deRedHoyKwh } as LecturaMedidor) : null };
}

/** Última lectura del medidor en un día (null si ese día no mandó nada). */
export async function ultimaLecturaMedidor(datalogSn: string, address: string, dia: string) {
  return (await lecturaMedidor(datalogSn, address, dia, 1)).lectura;
}

/** Primera lectura del medidor en un día (null si ese día no mandó nada). */
export async function primeraLecturaMedidor(datalogSn: string, address: string, dia: string) {
  const { count, lectura } = await lecturaMedidor(datalogSn, address, dia, 1);
  if (count <= 1) return lectura;
  return (await lecturaMedidor(datalogSn, address, dia, count)).lectura;
}

export const growattPausaCurvaMs = PAUSA_CURVA_MS;
export { enFila as growattEnFilaCurva };

export const growattPausaMs = PAUSA_MS;
export { dormir as growattDormir };
