import axios from "axios";

import { apiClient } from "./axios";
import type { OrigenLead } from "../types/leads.types";

// Agenda de instalación de cargadores de autos eléctricos.
//
// La página pública usa su propio cliente axios, sin el token ni los
// interceptores de la sesión: la abre cualquiera desde la web de Voltia, y un
// 401 o un toast de "sesión vencida" no tienen sentido ahí.

const publico = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:4000",
});

export type EstadoReservaCargador = "PENDIENTE" | "CONFIRMADA" | "A_CONFIRMAR" | "RECHAZADA" | "CANCELADA";

export interface ConfigPublicaCargadores {
  activa: boolean;
  departamentos: string[];
  departamentosEnZona: string[];
  localidadesEnZona: Array<{ departamento: string; localidad: string }>;
  /** Tope del video del recorrido, en MB. */
  maxVideoMb: number;
}

export interface DiaDisponible {
  fecha: string;
  franjas: FranjaLibre[];
}

export interface FranjaLibre {
  id: string;
  horario: string;
  libres: number;
}

export interface NuevaReservaCargador {
  nombre: string;
  celular: string;
  email: string;
  direccion: string;
  departamento: string;
  localidad: string;
  fecha?: string | null;
  franjaId?: string | null;
  tieneCargador: boolean;
  modeloCargador?: string | null;
  modeloAuto?: string | null;
  notas?: string | null;
  origen?: OrigenLead | null;
  /** Trampa para bots: siempre vacío. */
  web?: string;
}

export async function getConfigPublicaCargadores(): Promise<ConfigPublicaCargadores> {
  const { data } = await publico.get<{ config: ConfigPublicaCargadores }>("/api/publico/cargadores/config");
  return data.config;
}

export async function getDisponibilidadCargadores(): Promise<DiaDisponible[]> {
  const { data } = await publico.get<{ dias: DiaDisponible[] }>("/api/publico/cargadores/disponibilidad");
  return data.dias;
}

/**
 * Manda el formulario y el video juntos (multipart). Los datos van primero:
 * el server los lee antes de empezar a recibir el video.
 */
export async function crearReservaCargador(
  body: NuevaReservaCargador,
  video: File,
  onProgress?: (percent: number) => void,
) {
  const form = new FormData();
  form.append("datos", JSON.stringify(body));
  form.append("video", video);
  const { data } = await publico.post<{
    ok: boolean;
    estado: EstadoReservaCargador;
    fecha: string | null;
    horario: string | null;
  }>("/api/publico/cargadores/reservas", form, {
    timeout: 0,
    onUploadProgress: (e) => {
      if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100));
    },
  });
  return data;
}

// ── Gestión interna ────────────────────────────────────────────────────────

export interface FranjaCargadorConfig {
  /** Clave estable que guardan las reservas. */
  id: string;
  /** 0 = domingo … 6 = sábado. */
  dias: number[];
  horario: string;
  cupo: number;
}

export interface ConfigCargadores {
  activa: boolean;
  franjas: FranjaCargadorConfig[];
  anticipacionDias: number;
  horizonteDias: number;
  /** Fechas puntuales (YYYY-MM-DD) que no se ofrecen. */
  diasBloqueados: string[];
  departamentosEnZona: string[];
  localidadesEnZona: Array<{ departamento: string; localidad: string }>;
  avisarA: string[];
}

export interface ReservaCargador {
  id: string;
  estado: EstadoReservaCargador;
  nombre: string;
  celular: string;
  email: string;
  direccion: string;
  departamento: string;
  localidad: string;
  enZona: boolean;
  fecha: string | null;
  franjaId: string | null;
  horario: string | null;
  tieneCargador: boolean;
  modeloCargador: string | null;
  modeloAuto: string | null;
  notas: string | null;
  leadId: string | null;
  leadCode: string | null;
  videoId: string | null;
  video: { id: string; processingStatus: "PENDING" | "PROCESSING" | "READY" | "FAILED"; durationSeconds: number | null } | null;
  aprobadaEn: string | null;
  rechazadaEn: string | null;
  motivoRechazo: string | null;
  createdAt: string;
  canceladaEn: string | null;
}

export interface EstadoGoogleCargadores {
  estado: "NO_CONFIGURADO" | "CONECTADO" | "ERROR";
  detalle?: string;
}

export async function getConfigCargadores(): Promise<{
  config: ConfigCargadores;
  diasLibres: number;
  google: EstadoGoogleCargadores;
}> {
  const { data } = await apiClient.get<{ config: ConfigCargadores; diasLibres: number; google: EstadoGoogleCargadores }>(
    "/api/cargadores/config",
  );
  return data;
}

export async function guardarConfigCargadores(config: ConfigCargadores): Promise<ConfigCargadores> {
  const { data } = await apiClient.put<{ config: ConfigCargadores }>("/api/cargadores/config", config);
  return data.config;
}

/** `cerradas` suma las canceladas y las rechazadas. */
export async function getReservasCargadores(cerradas: boolean): Promise<ReservaCargador[]> {
  const { data } = await apiClient.get<{ reservas: ReservaCargador[] }>("/api/cargadores/reservas", {
    params: cerradas ? { cerradas: "1" } : undefined,
  });
  return data.reservas;
}

/** Los pedidos de un lead (panel del lead en Ventas). */
export async function getReservasDeLead(leadId: string): Promise<ReservaCargador[]> {
  const { data } = await apiClient.get<{ reservas: ReservaCargador[] }>(`/api/cargadores/reservas/del-lead/${leadId}`);
  return data.reservas;
}

export async function aprobarReservaCargador(id: string): Promise<void> {
  await apiClient.post(`/api/cargadores/reservas/${id}/aprobar`);
}

export async function rechazarReservaCargador(id: string, motivo: string | null): Promise<void> {
  await apiClient.post(`/api/cargadores/reservas/${id}/rechazar`, { motivo });
}

export async function cancelarReservaCargador(id: string): Promise<void> {
  await apiClient.post(`/api/cargadores/reservas/${id}/cancelar`);
}

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
  "setiembre", "octubre", "noviembre", "diciembre"];

/** "sábado 5 de diciembre" a partir de "2026-12-05". */
export function describirFecha(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const f = new Date(Date.UTC(y, m - 1, d));
  return `${DIAS[f.getUTCDay()]} ${d} de ${MESES[m - 1]}`;
}

export const DIAS_CORTOS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

export function mayuscula(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
