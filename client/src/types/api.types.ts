// ─── Enums ───────────────────────────────────────────────────────────────────

export type ProjectStatus =
  | "PROSPECT"
  | "ACTIVE"
  | "PAUSED"
  | "PLANNING"
  | "IN_PROGRESS"
  | "ON_HOLD"
  | "COMPLETED"
  | "CANCELLED"
  | "ARCHIVED";

export type StageStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "BLOCKED";
export type SubstageStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "BLOCKED"
  // Subetapa condicional que no corresponde a este proyecto (ej. el presupuesto
  // al tercerizado cuando la obra va con equipo propio). Cuenta como resuelta.
  | "NO_APLICA";
export type TaskStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "WAITING";
export type TaskPriority = "LOW" | "NORMAL" | "MEDIUM" | "HIGH" | "URGENT";
export type NotificationType =
  | "STAGE_COMPLETED"
  | "TASK_OVERDUE"
  | "PROJECT_DELAYED"
  | "SUBSTAGE_BLOCKED"
  | "BUDGET_ALERT"
  | "TASK_ASSIGNED"
  | "stage_overdue"
  | "substage_blocked"
  | "task_due"
  | "stage_changed"
  | "progress_milestone"
  | "project_delayed"
  | "goals_not_configured"
  | "deadline_warning"
  | "prev_substage_completed"
  | "engineering_completed"
  | "traspaso_asignado"
  | "traspaso_escalado"
  | "traspaso_por_confirmar"
  | "aviso_habilitacion_pendiente"
  | "ticket_actualizado"
  | "encuesta_disponible"
  | "capacitacion_comentario"
  | "seguro_granizo_por_vencer"
  | "seguro_granizo_impago"
  | "seguro_granizo_danio_plazo"
  | "documento_nueva_version"
  | "legajo_vencimiento"
  | "legajo_documento"
  | "soporte_alerta"
  | "soporte_aviso_cliente"
  | "lead_sin_tomar"
  | "pago_instalador_sin_monto";
export type PhaseType = "MONOFASICO" | "TRIFASICO_230" | "TRIFASICO_400";

// ─── Auth ────────────────────────────────────────────────────────────────────

// Los roles son datos (tabla `roles`), no un enum cerrado: el string genérico
// cubre roles creados desde Admin. Se listan los conocidos para autocompletado,
// pero se admite cualquier otro nombre de rol.
export type UserRole =
  | "ADMIN"
  | "ASESOR_COMERCIAL"
  | "INGENIERIA"
  | "OPERACIONES"
  | "FINANZAS"
  | "CLIENT"
  | "POSTVENTA"
  | "TRAMITACION_UTE"
  | "EXPERIENCIA_SOLAR"
  | "GERENTE_OPERACIONES"
  | "GERENTE_COMERCIAL"
  | "GERENTE_INGENIERIA"
  | "GERENTE_FINANZAS"
  | "LOGISTICA"
  | (string & {});

export interface User {
  id: string;
  /** null en los Generadores del portal que no tienen mail: entran con `username`. */
  email: string | null;
  /** Alias corto de ingreso, alternativo al mail. */
  username?: string | null;
  name: string;
  role: UserRole;
  passwordTemporary?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// ─── Projects list ───────────────────────────────────────────────────────────

/** Cuenta regresiva de plazo (SLA en días hábiles) de una etapa. La calcula el
 * backend (stage-sla.service). null si la etapa no tiene SLA o no arrancó. */
export type CountdownStatus = "ok" | "warning" | "overdue";
export interface StageCountdown {
  slaDiasHabiles: number;
  deadline: string;
  /** Días hábiles restantes. Negativo = vencida y creciente. */
  remainingBusinessDays: number;
  elapsedBusinessDays: number;
  status: CountdownStatus;
}

export interface ProjectCurrentStage {
  id: string;
  name: string;
  label?: string;
  status: StageStatus;
  progressPercent: number;
  responsibleUserId?: string | null;
  actualStartDate?: string | null;
  countdown?: StageCountdown | null;
}

export interface DatosTecnicosFaltante {
  codigo: string;
  mensaje: string;
}

/**
 * Paneles, inversor, red y montaje de la obra: la pre-ingeniería es la fuente y
 * se valida contra el unifilar. `faltantes` es lo que impide cerrar la
 * Pre-Ingeniería. GET /api/projects/:id/datos-tecnicos.
 */
export interface DatosTecnicosObra {
  preIngenieria: {
    versionNumber: number;
    cantidadPaneles: number | null;
    cantidadPanelesTexto: string | null;
    potenciaPanelW: number | null;
    inversor: string | null;
    inversorKw: number | null;
    red: PhaseType[];
    techo: string | null;
    inclinacion: "COPLANAR" | "INCLINADO" | null;
  } | null;
  unifilar: {
    versiones: { suministro: number; versionNumber: number }[];
    suministrosSinUnifilar: number[];
    cantidadPaneles: number;
    potenciasPanelW: number[];
    inversorKw: number;
    red: PhaseType[];
  } | null;
  /** Datos del sistema del proyecto (Datos técnicos / lista). */
  sistema: {
    cantidadPaneles: number | null;
    potenciasPanelW: number[];
    inversorKw: number | null;
    red: PhaseType[];
  } | null;
  propuesta: {
    versionNumber: number;
    tipoMontaje: string | null;
    cantidadPaneles: number | null;
    potenciaInversorKw: number | null;
  } | null;
  faltantes: DatosTecnicosFaltante[];
}

export interface ProjectListItem {
  id: string;
  code: string;
  clientName: string;
  /** Techo y coplanar/inclinado, de la última pre-ingeniería (ej. "Hormigón · inclinado"). */
  montaje?: string | null;
  /** Si tiene valor, el proyecto es una ampliación de esa obra. */
  parentProjectId?: string | null;
  locationCity: string;
  locationProvince: string;
  status: ProjectStatus;
  capacityKwp: number;
  progressPercent: number;
  /** Porcentaje de etapas completadas excluyendo POSTVENTA (0–100). */
  completionPercent: number;
  /** Nombres (StageType) de las etapas actualmente IN_PROGRESS. */
  currentStages: string[];
  /** Etapa fijada a mano para la vista (StageType) o null si es automático. */
  stageOverride?: string | null;
  /** Fecha de inicio de instalación (primer segment del schedule) si existe. */
  plannedWorkStart: string | null;
  /** Snapshot del color del equipo de instalación asignado, si existe. */
  installationTeamColor?: string | null;
  /** Snapshot del nombre del equipo de instalación asignado, si existe. */
  installationTeamName?: string | null;
  /** Tipo del equipo de instalación asignado, si existe. */
  installationTeamType?: "PROPIO" | "TERCERIZADO" | null;
  /** Nombre del asesor comercial que vendió el proyecto (salesperson), o null. */
  salespersonName?: string | null;
  /** Suma de días de desvío de las etapas completadas. */
  delayDays?: number;
  /** true si alguna etapa en curso ya pasó su plannedEndDate. */
  hasOverdueStage?: boolean;
  startDate: string | null;
  saleDate: string | null;
  plannedEndDate: string | null;
  actualEndDate?: string | null;
  createdAt: string;
  solarSystems: SolarSystem[];
  currentStage: ProjectCurrentStage | null;
  updatedAt: string;
}

export interface SolarSystem {
  id: string;
  projectId: string;
  order: number;
  description: string | null;
  inverterBrand: string | null;
  inverterPowerKw: number | null;
  inverterQuantity: number | null;
  inverterPhaseType: PhaseType | null;
  inverterModel: string | null;
  panelQuantity: number | null;
  panelPowerW: number | null;
  panelBrand: string | null;
  panelModel: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Project detail ──────────────────────────────────────────────────────────

export interface ProjectMetrics {
  progressPercent: number;
  daysElapsed: number;
  budgetUsedPercent: number | null;
}

export interface ChecklistItem {
  id: string;
  substageId: string;
  projectId: string;
  order: number;
  label: string;
  completed: boolean;
  completedAt: string | null;
  completedBy: string | null;
  notes: string | null;
  isRequired: boolean;
  isBlocker: boolean;
  isCustom: boolean;
  appliesWhenModalidadPago: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Áreas que comentan y adjuntan desde su propia pantalla. Mismos nombres que la línea de tiempo del cliente. */
/** `sales` solo lo pone el servidor (adjunto del lead que pasa al proyecto); no hay bloque de Ventas. */
export type AreaTrabajo = "sales" | "operaciones" | "ingenieria" | "ute" | "client" | "cobros";

export const AREA_TRABAJO_LABEL: Record<AreaTrabajo, string> = {
  sales: "Ventas",
  operaciones: "Operaciones",
  ingenieria: "Ingeniería",
  ute: "Tramitación UTE",
  client: "Experiencia Solar",
  cobros: "Finanzas",
};

export interface Comment {
  id: string;
  content: string;
  projectId: string | null;
  leadId: string | null;
  stageId: string | null;
  substageId: string | null;
  checklistItemId: string | null;
  taskId: string | null;
  /** Área desde cuya pantalla se escribió (bloque "Comentarios y archivos"). */
  area?: AreaTrabajo | null;
  isEdited: boolean;
  editedAt: string | null;
  createdAt: string;
  updatedAt: string;
  author: {
    id: string;
    name: string;
    /** Es ADMIN: el comentario se muestra como de Gerencia, no del área. */
    gerencia?: boolean;
  };
}

export interface AssignedUserRef {
  id: string;
  name: string;
  role: string | null;
}

export interface Substage {
  id: string;
  stageId: string;
  projectId: string;
  order: number;
  name: string;
  status: SubstageStatus;
  /** @deprecated texto legacy; usar userId + user */
  responsible: string | null;
  userId: string | null;
  user: AssignedUserRef | null;
  dueDate: string | null;
  plannedStartDate: string | null;
  plannedEndDate: string | null;
  actualStartDate: string | null;
  actualEndDate: string | null;
  actualDurationDays?: number | null;
  delayDays?: number | null;
  notes: string | null;
  deadline: string | null;
  deadlineManuallySet: boolean;
  isSystem?: boolean;
  uteAction?: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  checklistItems: ChecklistItem[];
}

export interface Stage {
  id: string;
  projectId: string;
  order: number;
  name: string;
  label?: string;
  status: StageStatus;
  progressPercent: number;
  plannedStartDate: string | null;
  plannedEndDate: string | null;
  actualStartDate: string | null;
  actualEndDate: string | null;
  plannedDurationDays: number | null;
  actualDurationDays: number | null;
  delayDays: number | null;
  actualDatesManuallyEdited?: boolean;
  /** Cuenta regresiva de plazo (SLA en días hábiles). null si no aplica. */
  countdown?: StageCountdown | null;
  /** @deprecated texto legacy; usar responsibleUserId + responsibleUser */
  responsibleName?: string | null;
  responsibleUserId?: string | null;
  responsibleUser?: AssignedUserRef | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  substages: Substage[];
}

export interface Task {
  id: string;
  projectId: string;
  stageId: string | null;
  substageId: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  /** @deprecated texto legacy; usar assignees */
  responsible: string | null;
  /** @deprecated primer asignado; usar assignees */
  userId: string | null;
  /** @deprecated primer asignado; usar assignees */
  user: AssignedUserRef | null;
  // Fuente de verdad de la asignación: varios responsables por tarea.
  assignees?: { id: string; name: string; email: string | null }[];
  dueDate: string | null;
  completedAt: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FileAttachment {
  id: string;
  projectId: string;
  stageId: string | null;
  substageId: string | null;
  filename: string;
  storedFilename: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  uploadedById: string | null;
  deletedAt: string | null;
  createdAt: string;
}

/** Ampliación listada desde el proyecto original. */
export interface ProjectAmpliacion {
  id: string;
  code: string;
  capacityKwp: number;
  status: ProjectStatus;
  createdAt: string;
}

export interface Project {
  id: string;
  code: string;
  clientName: string;
  capacityKwp: number;
  /** Cuántas "obras" vale el proyecto para la métrica ponderada (default 1). */
  pesoObra: number;
  locationCity: string;
  locationProvince: string;
  status: ProjectStatus;
  startDate: string | null;
  saleDate: string | null;
  plannedEndDate: string | null;
  actualEndDate: string | null;
  budgetUsd: number | null;
  /** Precio con IVA de la última propuesta publicada del lead (base de la facturación parcial). */
  precioPropuestaUsd?: number | null;
  executedUsd: number;
  estimatedMwhYear: number | null;
  co2TonsAvoided: number | null;
  clientEmail: string | null;
  clientPhone: string | null;
  clientAddress: string | null;
  /** Ubicación GPS del domicilio (Maps / Waze). Origen: WHATSAPP | TELEGRAM | MANUAL. */
  ubicacionLat?: number | null;
  ubicacionLng?: number | null;
  ubicacionEn?: string | null;
  ubicacionOrigen?: string | null;
  firstDateScheduledAt: string | null;
  // Datos generales del cliente (extraíbles con IA, ver ute-doc-extraction).
  // nombreCliente: nombre del cliente para docs UTE (separado del nombre
  // del proyecto, clientName). Se llena con la extracción de cédula.
  nombreCliente: string;
  ciCliente: string;
  calle: string;
  numCalle: string;
  personaFisica: boolean;
  empresa: boolean;
  cedulaPath: string | null;
  facturaUtePath: string | null;
  /** Códigos de la conexión en UTE (punto de suministro / abonado). */
  uteCodigoPS: string | null;
  uteCodigoAS: string | null;
  // Facturación al cliente. No todos los clientes "llevan factura".
  llevaFactura: boolean;
  // Qué se le factura: true = todo el presupuesto; false = facturarSinIvaUsd; null = a definir.
  facturacionNormal?: boolean | null;
  facturarSinIvaUsd?: number | null;
  facturaNota: string | null;
  facturaEmitida: boolean;
  facturaEmitidaEn: string | null;
  createdById: string;
  salespersonId: string | null;
  salesperson: { id: string; name: string } | null;
  // Ampliaciones. `parentProject` con valor = este proyecto ES una ampliación;
  // `ampliaciones` son las que se le hicieron a él. El árbol es plano: una
  // ampliación nunca tiene ampliaciones propias, se cuelgan todas de la raíz.
  parentProjectId: string | null;
  parentProject: { id: string; code: string; clientName: string } | null;
  ampliaciones?: ProjectAmpliacion[];
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  solarSystems: SolarSystem[];
  stages: Stage[];
  tasks: Task[];
  files: FileAttachment[];
  metrics: ProjectMetrics;
  currentStage: Stage | null;
  /** Etapa fijada a mano para la vista (StageType) o null si es automático. */
  stageOverride?: string | null;
  recentTasks: Task[];
  recentFiles: FileAttachment[];
  installationSchedule?: {
    id: string;
    teamName: string;
    teamColor: string;
    teamType: "PROPIO" | "TERCERIZADO";
    // Envelope (min/max de segments). Puede ser null si por alguna razón no hay
    // segments, pero en la práctica siempre viene.
    plannedWorkStart: string | null;
    plannedWorkEnd: string | null;
    confirmedAt: string | null;
    confirmedByUser: { id: string; name: string } | null;
    notes: string | null;
    segments: Array<{
      id: string;
      startDate: string;
      endDate: string;
      notes: string | null;
    }>;
  } | null;
  /** Trámite UTE asociado al proyecto (activo, no eliminado). */
  uteProcess?: import("../api/uteProcess.api").UteProcess | null;
  /** Lead del que salió el proyecto. Permite volver a Ventas sin buscarlo. */
  leadId?: string | null;
  modalidadPago?: "DIRECTO_50_50" | "FINANCIACION_BANCARIA" | "OTRO" | null;
  /** Qué se acordó, cuando la modalidad es OTRO. */
  modalidadPagoNota?: string | null;
  /** CRM: el contacto y la empresa del cliente (solo en el detalle). */
  contacto?: { id: string; nombre: string; telefono: string | null; email: string | null } | null;
  empresaCliente?: { id: string; razonSocial: string; rut: string | null } | null;
}

// ─── Substage patch response ──────────────────────────────────────────────────

export interface SubstagePatchResponse extends Substage {
  stageProgressPercent: number | null;
}

// ─── Audit ───────────────────────────────────────────────────────────────────

export interface AuditLog {
  id: string;
  entityType: string;
  entityId: string;
  projectId: string;
  userId: string | null;
  action: string;
  fieldChanged: string | null;
  oldValue: string | null;
  newValue: string | null;
  description: string;
  timestamp: string;
  metadata: Record<string, unknown> | null;
  user: {
    id: string;
    name: string;
    email: string;
  } | null;
}

// ─── Notifications ───────────────────────────────────────────────────────────

export interface Notification {
  id: string;
  projectId: string | null;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  /** Ruta interna a la que lleva al tocarla; si viene vacía se navega por tipo. */
  link?: string | null;
  project?: Pick<ProjectListItem, "id" | "clientName">;
}

// ─── Pagination ──────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ─── Errors ──────────────────────────────────────────────────────────────────

export interface ApiError {
  error: boolean;
  code: string;
  message: string;
}

export interface MetricsOverview {
  filterYear: number;
  filterQuarter: number | null;
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  installationsThisYear: number;
  installationsThisQuarter: number;
  obrasRealizadasPonderadasThisYear: number;
  obrasRealizadasPonderadasThisQuarter: number;
  kwpInstalledThisYear: number;
  kwpInstalledThisQuarter: number;
  avgDaysToScheduleFirstDate: number | null;
  totalKwp: number;
  totalMwhYear: number;
  totalCo2Tons: number;
  totalBudgetUsd: number;
  totalExecutedUsd: number;
  avgProgressPercent: number;
  avgSaleToDeliveryDays: number | null;
  goals: GoalProgress[];
}

export type GoalMetric = "INSTALLATIONS_COUNT" | "KWP_INSTALLED" | "LEADS_CREATED" | "PROPOSALS_SENT" | "CLOSED_WON";
export type GoalArea = "VENTAS" | "OPERACIONES";
export type GoalPeriod = "ANNUAL" | "QUARTERLY";

export interface GoalData {
  id: string;
  area: GoalArea;
  metric: GoalMetric;
  period: GoalPeriod;
  year: number;
  quarter: number | null;
  targetValue: number;
  createdBy?: { id: string; name: string };
  createdAt?: string;
}

export interface GoalProgress {
  id: string;
  metric: GoalMetric;
  period: GoalPeriod;
  quarter: number | null;
  targetValue: number;
  actualValue: number;
  percentAchieved: number | null;
  onTrack: boolean;
}

export interface MetricsSales {
  filterYear: number;
  filterQuarter: number | null;
  leadsCreatedThisYear: number;
  leadsCreatedThisQuarter: number | null;
  leadsCreatedThisWeek: number;
  proposalsSentThisYear: number;
  proposalsSentThisQuarter: number | null;
  proposalsSentThisWeek: number;
  closedWonThisYear: number;
  closedWonThisQuarter: number | null;
  closedWonThisWeek: number;
  closedLostThisYear: number;
  closedLostThisQuarter: number | null;
  conversionRate: number | null;
  avgLeadToProposal: number | null;
  avgProposalToVisit: number | null;
  avgVisitToClose: number | null;
  avgProposalToClose: number | null;
  goals: GoalProgress[];
}

export interface MetricsStageRow {
  stageName: string;
  stageLabel: string;
  avgActualDays: number;
  minActualDays: number;
  maxActualDays: number;
  completedCount: number;
  /** Plazo objetivo (SLA) en días hábiles, o null si no está configurado. */
  slaDiasHabiles: number | null;
  /** Etapas que cumplieron el plazo (duración ≤ SLA). */
  withinSlaCount: number;
  /** Etapas que se pasaron del plazo. */
  overSlaCount: number;
  /** % de etapas dentro del plazo (0–100), o null si no hay SLA/observaciones. */
  complianceRate: number | null;
  /** Desvío promedio en días hábiles (negativo = a tiempo), o null. */
  avgDelayBusinessDays: number | null;
}

export interface MetricsProjectRow {
  id: string;
  code: string;
  clientName: string;
  capacityKwp: number;
  status: ProjectStatus;
  progressPercent: number;
  daysElapsed: number;
  budgetUsd: number | null;
  executedUsd: number;
}

export interface ProjectGanttStage {
  id: string;
  name: string;
  label: string;
  plannedStart: string | null;
  plannedEnd: string | null;
  actualStart: string | null;
  actualEnd: string | null;
  status: StageStatus;
  progressPercent: number;
  delayDays: number | null;
}

export interface ProjectGanttResponse {
  projectId: string;
  projectCode: string;
  projectName: string;
  stages: ProjectGanttStage[];
}
