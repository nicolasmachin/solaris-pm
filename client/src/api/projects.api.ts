import { apiClient } from "./axios";
import type { DatosTecnicosObra, PhaseType, Project, ProjectListItem, SolarSystem } from "../types/api.types";

export interface SolarSystemPayload {
  order?: number;
  description?: string | null;
  inverterBrand?: string | null;
  inverterPowerKw?: number | null;
  inverterQuantity?: number | null;
  inverterPhaseType?: PhaseType | null;
  inverterModel?: string | null;
  panelQuantity?: number | null;
  panelPowerW?: number | null;
  panelBrand?: string | null;
  panelModel?: string | null;
}

export interface GetProjectsParams {
  status?: string;
  search?: string;
  stageInProgress?: string;
  sortBy?: "recent" | "createdAt" | "clientName" | "installationDate" | "progress";
  sortOrder?: "asc" | "desc";
  schedulable?: boolean;
  /** Incluir generadores livianos (Experiencia Solar / CSV). Solo enviar true. */
  includeLivianos?: boolean;
}

export async function getProjects(params?: GetProjectsParams): Promise<ProjectListItem[]> {
  const { data } = await apiClient.get<ProjectListItem[]>("/api/projects", { params });
  return data;
}

export async function getDatosTecnicos(id: string): Promise<DatosTecnicosObra> {
  const { data } = await apiClient.get<DatosTecnicosObra>(`/api/projects/${id}/datos-tecnicos`);
  return data;
}

export async function getProject(id: string): Promise<Project> {
  const { data } = await apiClient.get<Project>(`/api/projects/${id}`);
  return data;
}

export async function createProject(body: {
  clientName: string;
  capacityKwp: number;
  locationCity: string;
  locationProvince: string;
  budgetUsd?: number;
  estimatedMwhYear?: number;
  salespersonId?: string;
  clientEmail?: string;
  clientPhone?: string;
  clientAddress?: string;
  saleDate?: string;
  llevaFactura?: boolean;
  facturaNota?: string | null;
  solarSystem?: SolarSystemPayload;
}): Promise<Project> {
  const { data } = await apiClient.post<Project>("/api/projects", body);
  return data;
}

/**
 * Crea una ampliación del proyecto: una obra nueva sobre una instalación que ya
 * existe. Solo se manda lo propio de la ampliación — el cliente, la ubicación,
 * el contacto y los datos UTE los hereda del original en el backend.
 *
 * Si se llama parado sobre una ampliación, el backend la cuelga igual de la obra
 * raíz: el árbol es plano.
 */
export async function createAmpliacion(
  projectId: string,
  body: {
    capacityKwp: number;
    startDate?: string;
    saleDate?: string;
    plannedEndDate?: string | null;
    budgetUsd?: number | null;
    estimatedMwhYear?: number | null;
    solarSystem?: SolarSystemPayload;
  },
): Promise<Project> {
  const { data } = await apiClient.post<Project>(`/api/projects/${projectId}/ampliaciones`, body);
  return data;
}

export async function deleteProject(id: string): Promise<void> {
  await apiClient.delete(`/api/projects/${id}`);
}

export async function patchProject(
  id: string,
  body: {
    clientName?: string;
    capacityKwp?: number;
    pesoObra?: number;
    locationCity?: string;
    locationProvince?: string;
    status?: import("../types/api.types").ProjectStatus;
    budgetUsd?: number | null;
    clientEmail?: string | null;
    clientPhone?: string | null;
    clientAddress?: string | null;
    firstDateScheduledAt?: string | null;
    saleDate?: string | null;
    uteCodigoPS?: string | null;
    uteCodigoAS?: string | null;
    llevaFactura?: boolean;
    facturacion?: { normal: boolean; sinIvaUsd?: number | null; motivo?: string | null };
    facturaNota?: string | null;
    modalidadPago?: "DIRECTO_50_50" | "FINANCIACION_BANCARIA" | "OTRO";
    modalidadPagoNota?: string | null;
  }
): Promise<Project> {
  const { data } = await apiClient.patch<Project>(`/api/projects/${id}`, body);
  return data;
}

export async function createSolarSystem(projectId: string, body: SolarSystemPayload): Promise<SolarSystem> {
  const { data } = await apiClient.post<SolarSystem>(`/api/projects/${projectId}/systems`, body);
  return data;
}

export async function patchSolarSystem(projectId: string, solarSystemId: string, body: SolarSystemPayload): Promise<SolarSystem> {
  const { data } = await apiClient.patch<SolarSystem>(`/api/projects/${projectId}/systems/${solarSystemId}`, body);
  return data;
}

export async function deleteSolarSystem(projectId: string, solarSystemId: string): Promise<SolarSystem> {
  const { data } = await apiClient.delete<SolarSystem>(`/api/projects/${projectId}/systems/${solarSystemId}`);
  return data;
}

// Fija (o limpia con null) la etapa mostrada del proyecto a mano.
// Suministros (cuentas UTE) del proyecto: uno por sistema/inversor. Con uno
// solo es el caso de siempre; con más, cada uno tiene su consulta y su trámite.
export interface Suministro {
  numero: number;
  inversor: string | null;
  inversorMarca: string | null;
  inversorKw: number | null;
  panelW: number | null;
  paneles: number | null;
  cuentaUte: string;
  uteProcessId: string | null;
  consultaSentAt: string | null;
  titularNombre: string;
  titularCi: string;
  titularEmpresa: boolean;
  titularPropio: boolean;
  calle: string;
  numCalle: string;
  localidad: string;
  departamento: string;
  facturaUtePath: string | null;
  cedulaPath: string | null;
}

export async function getSuministros(projectId: string): Promise<Suministro[]> {
  const { data } = await apiClient.get<Suministro[]>(`/api/projects/${projectId}/suministros`);
  return data;
}

export async function setProjectStageOverride(projectId: string, stage: string | null): Promise<{ stageOverride: string | null }> {
  const { data } = await apiClient.patch(`/api/projects/${projectId}/stage-override`, { stage });
  return data;
}

/** "Cotizar ampliación" con el cotizador solar: crea (o reusa) el lead de ampliación de la obra. */
export async function createLeadAmpliacion(projectId: string, notas?: string) {
  const { data } = await apiClient.post<{ id: string; code: string; nuevo: boolean }>(
    `/api/projects/${projectId}/lead-ampliacion`,
    notas ? { notas } : {},
  );
  return data;
}
