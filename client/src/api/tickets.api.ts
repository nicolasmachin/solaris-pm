import { apiClient } from "./axios";

export type TicketEstado = "ABIERTO" | "DERIVADO" | "EN_PROGRESO" | "RESUELTO" | "CERRADO";
export type TicketPrioridad = "BAJA" | "MEDIA" | "ALTA";
export type AreaDerivable = "INGENIERIA" | "OPERACIONES";
/** Área a cargo del ticket: Experiencia Solar por defecto, o derivado. */
export type AreaTicket = "EXPERIENCIA_SOLAR" | "INGENIERIA" | "OPERACIONES";
export const AREA_TICKET_LABEL: Record<AreaTicket, string> = {
  EXPERIENCIA_SOLAR: "Experiencia Solar",
  INGENIERIA: "Ingeniería",
  OPERACIONES: "Operaciones",
};

export interface TicketRow {
  id: string;
  projectId: string;
  projectName: string;
  projectCode: string;
  titulo: string;
  estado: TicketEstado;
  prioridad: TicketPrioridad;
  areaDerivada: string | null;
  area: AreaTicket;
  asignadoAId: string | null;
  asignadoANombre: string | null;
  origenCliente: boolean;
  creadoPorNombre: string | null;
  createdAt: string;
}

export interface TicketComentario {
  id: string;
  autorId: string;
  autorNombre: string | null;
  contenido: string;
  esInterno: boolean;
  createdAt: string;
}

export interface TicketDetalle {
  id: string;
  projectId: string;
  /** El caso de la mesa de Soporte del que nació (solo interno). */
  soporteCaso?: { id: string; titulo: string; estado: string } | null;
  titulo: string;
  descripcion: string;
  estado: TicketEstado;
  prioridad: TicketPrioridad;
  areaDerivada: string | null;
  area: AreaTicket;
  origenCliente: boolean;
  creadoPorNombre: string | null;
  asignadoAId: string | null;
  asignadoANombre: string | null;
  resueltoEn: string | null;
  resueltoPorNombre: string | null;
  cerradoEn: string | null;
  createdAt: string;
  updatedAt: string;
  comentarios: TicketComentario[];
}

export async function listTickets(params?: {
  estado?: TicketEstado;
  area?: string;
  projectId?: string;
  mias?: boolean;
  asignadosAMi?: boolean;
}): Promise<TicketRow[]> {
  const { data } = await apiClient.get<{ tickets: TicketRow[] }>("/api/tickets", { params });
  return data.tickets;
}

export async function getTicket(id: string): Promise<TicketDetalle> {
  const { data } = await apiClient.get<TicketDetalle>(`/api/tickets/${id}`);
  return data;
}

export async function createTicket(body: {
  projectId: string;
  titulo: string;
  descripcion: string;
  prioridad?: TicketPrioridad;
  soporteCasoId?: string;
}): Promise<TicketDetalle> {
  const { data } = await apiClient.post<TicketDetalle>("/api/tickets", body);
  return data;
}

export async function updateTicket(
  id: string,
  body: { titulo?: string; descripcion?: string; prioridad?: TicketPrioridad },
): Promise<TicketDetalle> {
  const { data } = await apiClient.patch<TicketDetalle>(`/api/tickets/${id}`, body);
  return data;
}

export async function deleteTicket(id: string): Promise<void> {
  await apiClient.delete(`/api/tickets/${id}`);
}

export async function addComentario(id: string, contenido: string, esInterno: boolean): Promise<TicketDetalle> {
  const { data } = await apiClient.post<TicketDetalle>(`/api/tickets/${id}/comentarios`, { contenido, esInterno });
  return data;
}

export async function derivarTicket(id: string, areaDerivada: AreaDerivable): Promise<TicketDetalle> {
  const { data } = await apiClient.post<TicketDetalle>(`/api/tickets/${id}/derivar`, { areaDerivada });
  return data;
}

export async function enProgresoTicket(id: string): Promise<TicketDetalle> {
  const { data } = await apiClient.post<TicketDetalle>(`/api/tickets/${id}/en-progreso`, {});
  return data;
}

export async function resolverTicket(id: string): Promise<TicketDetalle> {
  const { data } = await apiClient.post<TicketDetalle>(`/api/tickets/${id}/resolver`, {});
  return data;
}

export async function cerrarTicket(id: string): Promise<TicketDetalle> {
  const { data } = await apiClient.post<TicketDetalle>(`/api/tickets/${id}/cerrar`, {});
  return data;
}

// ─── Helpers de presentación (compartidos por la UI) ─────────────────────────

export const ESTADO_LABEL: Record<TicketEstado, string> = {
  ABIERTO: "Abierto",
  DERIVADO: "Derivado",
  EN_PROGRESO: "En progreso",
  RESUELTO: "Resuelto",
  CERRADO: "Cerrado",
};

export const PRIORIDAD_LABEL: Record<TicketPrioridad, string> = {
  BAJA: "Baja",
  MEDIA: "Media",
  ALTA: "Alta",
};

/** Quiénes pueden tener un ticket de esa área (sus roles y administración). */
export async function getPersonasArea(area: AreaTicket): Promise<Array<{ id: string; nombre: string; rol: string }>> {
  const { data } = await apiClient.get<{ personas: Array<{ id: string; nombre: string; rol: string }> }>("/api/tickets/personas", { params: { area } });
  return data.personas;
}

/** Cambia el área y/o la persona a cargo. asignadoAId null = toda el área. */
export async function asignarTicket(id: string, body: { area?: AreaTicket; asignadoAId?: string | null }): Promise<TicketDetalle> {
  const { data } = await apiClient.post<TicketDetalle>(`/api/tickets/${id}/asignar`, body);
  return data;
}
