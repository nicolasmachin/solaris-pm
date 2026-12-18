import { apiClient } from "./axios";
import type { ResumenPlan } from "./planGranizo.api";

// ─── Tipos del módulo Experiencia de Clientes (Ola 1 / MVP) ──────────────────

export type InteractionChannel = "WHATSAPP" | "EMAIL" | "LLAMADA" | "VISITA" | "OTRO";
export type InteractionDirection = "ENTRANTE" | "SALIENTE";
export type InteractionReason = "BIENVENIDA" | "SEGUIMIENTO" | "AVISO_HABILITACION" | "CONSULTA" | "OTRO";
export type ClienteEstado = "ACTIVO" | "FINALIZADO" | "ARCHIVADO" | "PROSPECTO";
// "Etapa" del CRM = recorrido del cliente en 3 etapas (E1/E2/E3).
export type ClienteRecorrido = "E1" | "E2" | "E3";
export type ClienteSortBy = "prioridad" | "nombre" | "fechaEntrega" | "potenciaKwp" | "etapa" | "proximoMantenimiento";
export type SortDir = "asc" | "desc";

// Próximo mantenimiento = próximo aniversario de la puesta en marcha. null si el
// cliente aún no está habilitado.
export interface MantenimientoInfo {
  aniosQueCumple: number;
  proximoAniversario: string; // ISO date (YYYY-MM-DD)
  diasRestantes: number;
}

// Etapa con dos niveles: recorrido del cliente (E1/E2/E3) + sub-etapa del
// pipeline operativo en curso.
export interface EtapaInfo {
  recorrido: { codigo: ClienteRecorrido; nombreCorto: string; nombreLargo: string };
  pipeline: { stage: string; label: string };
}

export interface ClienteListItem {
  projectId: string;
  nombre: string;
  mail: string | null;
  telefono: string | null;
  departamento: string | null;
  potenciaKwp: number | null;
  /** Fin de obra. NO es la venta ni la habilitación. */
  fechaEntrega: string | null;
  fechaVenta: string | null;
  fechaHabilitacion: string | null;
  asesor: { id: string; nombre: string } | null;
  etapa: EtapaInfo | null;
  estado: ClienteEstado;
  ultimoContactoEn: string | null; // ISO datetime de la última interacción
  avisoHabilitacionPendiente: boolean; // Regla de Oro: UTE finalizó y CX no avisó
  mantenimiento: MantenimientoInfo | null; // próximo aniversario (mantenimiento)
  hasPortalUser: boolean; // ya tiene usuario de portal (Generador) creado/vinculado
  /** Plan de Protección contra Granizo. `alerta` = nombre en rojo (por vencer, en gracia, suspendido o vencido). */
  planGranizo: ResumenPlan | null;
  diasSinContacto: number | null; // null = nunca hubo contacto registrado
  fueraDeCadencia: boolean; // supera la cadencia de su etapa (config. en Admin)
  /** Hoy se le cumple la cadencia (día de tolerancia): hay que escribirle hoy. */
  tocaContactoHoy?: boolean;
  /** Avisos clave pendientes con el reloj corriendo. Vacío = nada urgente. */
  avisosClavePendientes: string[];
  hayNovedad: boolean; // pasó algo posterior al último contacto registrado
  /** Cuándo se marcó "ya lo vi" por última vez. null = nunca se limpió. */
  novedadVistaEn: string | null;
}

export interface BloqueRecorrido {
  recorrido: ClienteRecorrido;
  nombreCorto: string;
  nombreLargo: string;
  total: number;
  fueraDeCadencia: number;
  conAlerta: number;
  conNovedad: number;
  clientes: ClienteListItem[];
}

// El recorrido: la cartera partida en los tres bloques del proceso, cada uno
// ordenado por días sin contacto (las alertas con plazo van arriba).
export async function getRecorrido(filters: ClientesFilters = {}): Promise<BloqueRecorrido[]> {
  const { data } = await apiClient.get<{ bloques: BloqueRecorrido[] }>("/api/clientes/recorrido", {
    params: cleanParams(filters),
  });
  return data.bloques;
}

export interface ClienteInteraction {
  id: string;
  channel: InteractionChannel;
  direction: InteractionDirection | null;
  reason: InteractionReason | null;
  content: string;
  autor: { id: string; nombre: string };
  /** Lo registró un ADMIN: se rotula GERENCIA. */
  gerencia?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ClienteFicha extends ClienteListItem {
  /** Con qué entra el Generador al portal (mail o alias). null si no tiene acceso. */
  portalIdentificador: string | null;
  /** Lead de origen y trámite, para los enlaces a los otros módulos. */
  leadId: string | null;
  uteProcessId: string | null;
  direccion: string | null;
  tramiteUte: { etapa: string; desde: string | null } | null;
  interacciones: ClienteInteraction[];
  proyectoUrl: string;
  /** Tiene una planta Growatt o Huawei vinculada: muestra la vista de energía. */
  tienePlantaMonitoreo?: boolean;
}

export interface ClientesFilters {
  search?: string;
  estado?: ClienteEstado;
  asesorId?: string;
  departamento?: string;
  etapa?: ClienteRecorrido;
  avisoPendiente?: boolean; // Regla de Oro: habilitados sin aviso registrado
  fueraDeCadencia?: boolean; // superan la cadencia de contacto de su etapa
  sortBy?: ClienteSortBy;
  sortDir?: SortDir;
}

export interface ClientesListResponse {
  items: ClienteListItem[];
  total: number;
  page: number;
  pageSize: number;
}

// `undefined` y strings vacíos se descartan para no mandar query params ruidosos.
function cleanParams(obj: object): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined && v !== null && v !== "") out[k] = v;
  }
  return out;
}

export async function getClientes(
  filters: ClientesFilters,
  page: number,
  pageSize: number,
): Promise<ClientesListResponse> {
  const { data } = await apiClient.get<ClientesListResponse>("/api/clientes", {
    params: cleanParams({ ...filters, page, pageSize }),
  });
  return data;
}

export interface TimelineItem {
  id: string;
  source:
    | "sales"
    | "project"
    | "operaciones"
    | "ingenieria"
    | "ute"
    | "client"
    | "ticket"
    | "survey"
    | "docs"
    | "cobros";
  kind: "stage_change" | "comment" | "interaction" | "document" | "handoff" | "ticket" | "survey";
  text: string;
  autor: { id: string; nombre: string } | null;
  /** Comentario de un ADMIN: se rotula GERENCIA en lugar del área. */
  gerencia?: boolean;
  /** Lo produjo el sistema, no una persona. */
  automatico: boolean;
  createdAt: string;
  meta?: {
    channel?: InteractionChannel;
    direction?: InteractionDirection | null;
    reason?: InteractionReason | null;
    /** Comentarios: dónde se dejó (etapa, subetapa, checklist o tarea). */
    origen?: string;
    [key: string]: unknown;
  };
}

export async function getClienteTimeline(projectId: string): Promise<TimelineItem[]> {
  const { data } = await apiClient.get<TimelineItem[]>(`/api/clientes/${projectId}/timeline`);
  return data;
}

export async function getClienteFicha(projectId: string): Promise<ClienteFicha> {
  const { data } = await apiClient.get<ClienteFicha>(`/api/clientes/${projectId}`);
  return data;
}

// Edición inline desde el listado. Devuelve el ClienteListItem actualizado
// (para refrescar la fila sin refetch).
export interface PatchClientePayload {
  mail?: string | null;
  telefono?: string | null;
  fechaEntrega?: string | null;
  nombre?: string;
  departamento?: string;
  potencia?: number;
  asesor?: string | null; // salespersonId
  estado?: ClienteEstado;
  direccion?: string | null;
  fechaVenta?: string | null;
  etapa?: ClienteRecorrido | null; // override manual E1/E2/E3
}

export async function patchCliente(
  projectId: string,
  body: PatchClientePayload,
): Promise<ClienteListItem> {
  const { data } = await apiClient.patch<ClienteListItem>(`/api/clientes/${projectId}`, body);
  return data;
}

// Borra (lógicamente) un Generador. Desaparece del listado; queda recuperable
// en la base. Requiere permiso EXPERIENCIA_CLIENTES:DELETE.
export async function deleteCliente(projectId: string): Promise<void> {
  await apiClient.delete(`/api/clientes/${projectId}`);
}

// ─── Usuario de portal (Generador) del cliente ───────────────────────────────

export interface CrearPortalUserPayload {
  name: string;
  /** Opcional: sin mail, el backend arma el usuario con la cédula o un alias del nombre. */
  email?: string | null;
  /** Alias explícito. Si viene, gana sobre la cascada automática. */
  username?: string | null;
  temporaryPassword: string;
  phone?: string | null;
}

export interface CrearPortalUserResult {
  userId: string;
  name: string;
  email: string | null;
  username: string | null;
  /** Lo que hay que dictarle al cliente para entrar: el mail, o el alias si no tiene. */
  identificador: string;
  linked: boolean; // true → se vinculó un Generador existente; false → recién creado
}

// Crea (o vincula) el usuario de portal del cliente para un proyecto.
// Requiere permiso EXPERIENCIA_CLIENTES:CREATE.
export async function crearPortalUser(
  projectId: string,
  body: CrearPortalUserPayload,
): Promise<CrearPortalUserResult> {
  const { data } = await apiClient.post<CrearPortalUserResult>(
    `/api/clientes/${projectId}/portal-user`,
    body,
  );
  return data;
}

export interface ResetPortalUserResult {
  userId: string;
  name: string;
  email: string | null;
  username: string | null;
  identificador: string;
}

// Resetea la contraseña del usuario de portal del proyecto a una nueva temporal
// (para reenviar el acceso). Requiere permiso EXPERIENCIA_CLIENTES:CREATE.
export async function resetPortalUser(
  projectId: string,
  temporaryPassword: string,
): Promise<ResetPortalUserResult> {
  const { data } = await apiClient.post<ResetPortalUserResult>(
    `/api/clientes/${projectId}/portal-user/reset`,
    { temporaryPassword },
  );
  return data;
}

// ─── Importación CSV ─────────────────────────────────────────────────────────

export interface ImportRowData {
  nombre: string;
  mail: string | null;
  telefono: string | null;
  departamento: string | null;
  potenciaKwp: number | null;
  status: string;
  fechaEntrega: string | null;
  asesorId: string | null;
  asesorNombre: string | null;
  warnings: string[];
  duplicado: boolean;
}

export interface ImportPreviewResponse {
  headersEsperados: string[];
  headersUsables: string[];
  headersIgnorados: string[];
  headersFaltantes: string[];
  rows: ImportRowData[];
  resumen: { total: number; importables: number; duplicados: number; sinNombre: number };
}

export async function importPreview(file: File): Promise<ImportPreviewResponse> {
  const form = new FormData();
  form.append("file", file);
  const { data } = await apiClient.post<ImportPreviewResponse>("/api/clientes/import/preview", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export type ImportConfirmRow = {
  nombre: string;
  mail?: string | null;
  telefono?: string | null;
  departamento?: string | null;
  potenciaKwp?: number | null;
  status?: string;
  fechaEntrega?: string | null;
  asesorId?: string | null;
};

export async function importConfirm(rows: ImportConfirmRow[]): Promise<{ creados: number; errores: string[] }> {
  const { data } = await apiClient.post<{ creados: number; errores: string[] }>("/api/clientes/import/confirm", { rows });
  return data;
}

export async function createInteraction(
  projectId: string,
  body: {
    channel: InteractionChannel;
    content: string;
    direction?: InteractionDirection;
    reason?: InteractionReason;
    /** Pasos del recorrido que resuelve el mensaje: se cierran solos al registrarlo. */
    checks?: string[];
  },
): Promise<ClienteInteraction> {
  const { data } = await apiClient.post<ClienteInteraction>(
    `/api/clientes/${projectId}/interacciones`,
    body,
  );
  return data;
}

export async function getInteractions(projectId: string): Promise<ClienteInteraction[]> {
  const { data } = await apiClient.get<ClienteInteraction[]>(`/api/clientes/${projectId}/interacciones`);
  return data;
}

export async function patchInteraction(
  id: string,
  body: { content: string; channel?: InteractionChannel },
): Promise<ClienteInteraction> {
  const { data } = await apiClient.patch<ClienteInteraction>(`/api/clientes/interacciones/${id}`, body);
  return data;
}

export async function deleteInteraction(id: string): Promise<void> {
  await apiClient.delete(`/api/clientes/interacciones/${id}`);
}

// Descarga el CSV respetando los filtros activos. Usa el token del interceptor
// vía apiClient (responseType blob) y dispara la descarga en el navegador.
export async function exportClientes(filters: ClientesFilters): Promise<void> {
  const response = await apiClient.get("/api/clientes/export", {
    params: cleanParams(filters),
    responseType: "blob",
  });
  const blob = new Blob([response.data as BlobPart], { type: "text/csv;charset=utf-8" });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  const fecha = new Date().toISOString().slice(0, 10);
  a.download = `clientes_voltia_${fecha}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}


// ─── Checks del recorrido de Experiencia Solar ───────────────────────────────

export interface RecorridoCheck {
  id: string;
  recorrido: ClienteRecorrido;
  codigo: string;
  titulo: string;
  detalle: string | null;
  orden: number;
  venceEn: string | null;
  vencido: boolean;
  completado: boolean;
  completadoEn: string | null;
  completadoPor: string | null;
  nota: string | null;
  esDinamico: boolean;
  /** Uno de los tres avisos que el cliente sí o sí tiene que recibir. */
  clave: boolean;
  /** La IA cree que una conversación de WhatsApp lo cumplió; falta confirmarlo. */
  sugerencia: { motivo: string; at: string } | null;
}

export async function getChecks(projectId: string): Promise<RecorridoCheck[]> {
  const { data } = await apiClient.get<{ checks: RecorridoCheck[] }>(`/api/clientes/${projectId}/checks`);
  return data.checks;
}

// ─── Trámite UTE: el mismo timeline que ve el cliente en su portal ───────────

export interface UteTimelineItem {
  key: string;
  label: string;
  description: string;
  responsible: "VOLTIA" | "UTE";
  status: "completed" | "current" | "pending";
  completedAt: string | null;
}

export interface ClienteUte {
  caseNumber: string | null;
  currentStage: string | null;
  finalizedAt: string | null;
  timeline: UteTimelineItem[];
  /** Con varios suministros (una cuenta UTE por inversor), el estado de cada uno. Vacío si hay uno solo. */
  suministros: { numero: number; cuentaUte: string | null; currentStage: string; finalizedAt: string | null }[];
}

export async function getClienteUte(projectId: string): Promise<ClienteUte> {
  const { data } = await apiClient.get<ClienteUte>(`/api/clientes/${projectId}/ute`);
  return data;
}

export async function patchCheck(checkId: string, completado: boolean): Promise<RecorridoCheck> {
  const { data } = await apiClient.patch<RecorridoCheck>(`/api/clientes/checks/${checkId}`, { completado });
  return data;
}

/** Confirma (cierra el paso) o descarta la sugerencia de la IA. */
export async function responderSugerencia(checkId: string, aceptar: boolean): Promise<RecorridoCheck> {
  const { data } = await apiClient.post<RecorridoCheck>(`/api/clientes/checks/${checkId}/sugerencia`, { aceptar });
  return data;
}

/**
 * "Ya lo vi": apaga el punto de novedad sin registrar un contacto que no existió.
 * Es global (se apaga para todos) y no es definitivo: cualquier actividad posterior
 * lo vuelve a prender. `vista: false` lo vuelve a prender a mano.
 */
export async function marcarNovedadVista(projectId: string, vista = true): Promise<ClienteListItem> {
  const { data } = await apiClient.post<ClienteListItem>(`/api/clientes/${projectId}/novedad-vista`, { vista });
  return data;
}

// ─── Alta a mano de un cliente ya instalado y habilitado ─────────────────────
export type AltaManualCliente = {
  nombre: string;
  departamento: string;
  ciudad?: string | null;
  direccion?: string | null;
  telefono?: string | null;
  mail?: string | null;
  potenciaKwp: number;
  fechaHabilitacion: string;
  habilitacionAproximada?: boolean;
  fechaFinObra?: string | null;
  asesorId?: string | null;
  confirmarDuplicado?: boolean;
};

export async function crearClienteManual(input: AltaManualCliente): Promise<{ id: string; code: string; clientName: string }> {
  const { data } = await apiClient.post<{ id: string; code: string; clientName: string }>("/api/clientes/manual", input);
  return data;
}
